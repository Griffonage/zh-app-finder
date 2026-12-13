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
  LocalStorage,
} from "@raycast/api";
import { useEffect, useState } from "react";
import { Options, Provider, defaults, formOptions, names } from "./settings";
import { preferences, savePreferences, lastScan } from "./preferences";
import { makeEngine } from "./model";

export default function Configure({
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
  const [provider, select] = useState(initial.recognition);
  const [automatic, setAutomatic] = useState(initial.automatic);
  const [autoAI, setAutoAI] = useState(!!initial.autoSince);
  const [minutes, setMinutes] = useState(String(initial.minutes));
  const [endpoint, setEndpoint] = useState(initial.endpoint || "");
  const [model, setModel] = useState(initial.model || "");
  const [apiKey, setKey] = useState("");
  const [clearKey, setClear] = useState(false);
  const [saving, setSaving] = useState(false);
  const [previous, setPrevious] = useState<number>();
  useEffect(() => {
    void LocalStorage.getItem<number>(lastScan)
      .then(setPrevious)
      .catch(() => {});
  }, []);
  async function save() {
    if (saving) return;
    let next: Options;
    try {
      next = formOptions(initial, {
        recognition: provider,
        automatic,
        minutes,
        endpoint,
        model,
        apiKey,
        autoAI,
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
      navigationTitle="识别与更新设置"
      isLoading={saving}
      enableDrafts={false}
      actions={
        <ActionPanel>
          <Action.SubmitForm title="保存设置" onSubmit={save} />
        </ActionPanel>
      }
    >
      <Form.Dropdown
        id="recognition"
        title="识别服务"
        value={provider}
        onChange={(v) => {
          if (v === provider) return;
          select(v as Provider);
          setAutoAI(false);
          setModel(v === initial.recognition ? initial.model || "" : "");
          setKey("");
          setClear(false);
          setEndpoint(v === initial.recognition ? initial.endpoint || "" : "");
        }}
      >
        <Form.Dropdown.Item value="raycast" title="Raycast AI（默认）" />
        <Form.Dropdown.Item value="offline" title="本地词库" />
        <Form.Dropdown.Item value="ollama" title="本机 Ollama" />
        <Form.Dropdown.Item value="custom" title="自定义 · Chat Completions" />
      </Form.Dropdown>
      {provider === "raycast" && (
        <Form.Description
          title="Raycast AI"
          text="使用 Raycast 账户的 AI 权限，无需填写地址、模型或密钥。"
        />
      )}
      {provider === "offline" && (
        <Form.Description
          title="本地词库"
          text="扫描和更新均在本机完成，不调用模型。"
        />
      )}
      {provider === "custom" && (
        <Form.TextField
          id="endpoint"
          title="接口地址"
          placeholder="https://api.deepseek.com/chat/completions"
          value={endpoint}
          onChange={(v) => {
            setEndpoint(v);
            setAutoAI(false);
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
      {initial.apiKey && provider !== "custom" && (
        <Form.Description text="切换服务并保存后会移除本插件保存的自定义密钥。" />
      )}
      <Form.Separator />
      <Form.Checkbox
        id="automatic"
        title="自动更新"
        label="定时检查新装、移动和卸载的软件"
        value={automatic}
        onChange={setAutomatic}
      />
      {automatic && (
        <Form.TextField
          id="minutes"
          title="间隔（分钟）"
          value={minutes}
          onChange={setMinutes}
          placeholder="10"
        />
      )}
      {automatic && provider !== "offline" && (
        <Form.Checkbox
          id="autoAI"
          title="后台识别"
          label="仅自动识别启用后新增且未分类的应用"
          value={autoAI}
          onChange={setAutoAI}
        />
      )}
      {previous && (
        <Form.Description
          title="上次更新"
          text={new Date(previous).toLocaleString("zh-CN")}
        />
      )}
      <Form.Description
        text={
          automatic
            ? "支持 1 至 1440 分钟。请在 Raycast 中启用「更新应用索引」的 Background Refresh。手动 zhup 会先预览待识别的名称。"
            : "暂停后台检查。仍可用 zhup 手动更新。"
        }
      />
    </Form>
  );
}
