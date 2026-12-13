import {
  ActionPanel,
  Action,
  Form,
  showToast,
  Toast,
  confirmAlert,
  popToRoot,
  closeMainWindow,
  useNavigation,
  openExtensionPreferences,
} from "@raycast/api";
import { useEffect, useState } from "react";
import { Options, defaults, formOptions, names } from "./settings";
import { preferences, savePreferences } from "./preferences";
import { makeEngine } from "./model";

export default function ModelSettings({
  onSaved,
}: { onSaved?: () => Promise<void> } = {}) {
  const [initial, setInitial] = useState<Options>();
  useEffect(() => {
    preferences()
      .then(setInitial)
      .catch(() => {
        setInitial({ ...defaults, automatic: false });
        void showToast({
          style: Toast.Style.Failure,
          title: "设置读取失败，请重新配置",
        });
      });
  }, []);
  return initial ? (
    <Editor initial={initial} onSaved={onSaved} />
  ) : (
    <Form isLoading />
  );
}
function Editor({
  initial,
  onSaved,
}: {
  initial: Options;
  onSaved?: () => Promise<void>;
}) {
  const { pop } = useNavigation();
  const { recognition: provider, automatic } = initial;
  const [endpoint, setEndpoint] = useState(initial.endpoint || "");
  const [model, setModel] = useState(initial.model || "");
  const [apiKey, setKey] = useState("");
  const [clearKey, setClear] = useState(false);
  const [saving, setSaving] = useState(false);
  if (provider !== "custom" && provider !== "ollama")
    return (
      <Form
        navigationTitle="模型参数"
        actions={
          <ActionPanel>
            <Action title="打开插件设置" onAction={openExtensionPreferences} />
          </ActionPanel>
        }
      >
        <Form.Description
          title={names[provider]}
          text="当前服务无需填写模型参数。按回车打开插件设置，选择自定义 AI 或本机 Ollama 后再运行 zhmodel。"
        />
      </Form>
    );
  async function save() {
    if (saving) return;
    let next: Options;
    try {
      next = formOptions(initial, {
        recognition: provider,
        automatic,
        minutes: String(initial.minutes),
        endpoint,
        model,
        apiKey,
        autoAI: !!initial.autoSince,
        clearKey,
      });
    } catch (e) {
      await showToast({
        style: Toast.Style.Failure,
        title: e instanceof Error ? e.message : "请检查设置",
      });
      return;
    }
    if (next.autoSince && next.autoSince !== initial.autoSince) {
      const destination = makeEngine(next)?.destination || names[provider];
      if (
        !(await confirmAlert({
          title: "允许自动识别今后新增的应用？",
          message:
            "每次最多将 8 个新发现且未分类的应用名发送给 " +
            destination +
            "。不发送路径或文件内容。可能消耗模型额度。",
          primaryAction: { title: "允许并保存" },
        }))
      )
        return;
    }
    if (next.autoSince && next.autoSince !== initial.autoSince)
      next.autoSince = Date.now();
    setSaving(true);
    try {
      await savePreferences(next);
      if (onSaved) {
        await onSaved();
        pop();
      } else {
        await popToRoot();
        await closeMainWindow();
      }
      await showToast({
        style: Toast.Style.Success,
        title: "已保存 · " + names[provider],
        message: automatic
          ? "每 " + next.minutes + " 分钟检查一次，请保持 Raycast 后台刷新开启"
          : "自动更新已关闭",
      });
    } catch {
      await showToast({
        style: Toast.Style.Failure,
        title: "设置保存失败，请重试",
      });
    } finally {
      setSaving(false);
    }
  }
  return (
    <Form
      navigationTitle="模型参数"
      isLoading={saving}
      enableDrafts={false}
      actions={
        <ActionPanel>
          <Action.SubmitForm title="保存设置" onSubmit={save} />
        </ActionPanel>
      }
    >
      <Form.Description
        title="识别服务"
        text={names[provider] + " · 运行 zhset 切换服务和更新频率"}
      />
      {provider === "custom" && (
        <Form.TextField
          id="endpoint"
          title="接口地址"
          placeholder="https://api.deepseek.com/chat/completions"
          value={endpoint}
          onChange={(v) => {
            setEndpoint(v);
            setKey("");
          }}
        />
      )}
      {provider === "custom" && !clearKey && (
        <Form.PasswordField
          id="apiKey"
          title="API Key"
          placeholder={
            initial.apiKey && endpoint === initial.endpoint
              ? "留空沿用已有密钥"
              : "仅发送到上面的接口"
          }
          value={apiKey}
          onChange={setKey}
        />
      )}
      {provider === "custom" && initial.apiKey && (
        <Form.Checkbox
          id="clearKey"
          label="清除已保存的密钥"
          value={clearKey}
          onChange={(v) => {
            setClear(v);
            setKey("");
          }}
        />
      )}
      {(provider === "custom" || provider === "ollama") && (
        <Form.TextField
          id="model"
          title="模型名称"
          value={model}
          onChange={setModel}
          placeholder={provider === "custom" ? "deepseek-flash" : "qwen2.5:7b"}
        />
      )}
    </Form>
  );
}
