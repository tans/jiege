import React, { useState } from 'react';
import { normalizeJiegeTokenKey } from '../../../shared/jiegeTokenGateway';

interface Props {
  keyConfigured: boolean;
  onSave: (key: string) => Promise<void>;
}

export default function JieGeTokenSection({ keyConfigured, onSave }: Props) {
  const [key, setKey] = useState('');
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState('');

  const commit = async (input: string, remove = false) => {
    if (saving) return;
    const normalized = normalizeJiegeTokenKey(input);
    if (!remove && !normalized) {
      setNotice('请填写有效的供销社 Key，中间不要带空格。');
      return;
    }
    setSaving(true);
    setNotice('');
    try {
      await onSave(normalized);
      setKey('');
      setNotice(remove ? 'Key 已移除。' : 'Key 已保存。发送一条消息即可验证连接。');
    } catch {
      setNotice('保存没成功，请重试。');
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="max-w-lg space-y-4">
      <div>
        <h2 className="text-base font-semibold">GPT</h2>
        <p className="text-sm text-secondary">供销社快捷接入固定为 GPT。这里只填 Key，其他模型仍可在下面配置。</p>
      </div>
      <form className="space-y-3" onSubmit={(event) => { event.preventDefault(); void commit(key); }}>
        <label htmlFor="jiege-token-key" className="block text-sm">Token 供销社 Key</label>
        <input
          id="jiege-token-key"
          type="password"
          autoComplete="off"
          spellCheck={false}
          value={key}
          placeholder={keyConfigured ? '已配置，输入新的 Key 可替换' : '粘贴供销社 Key'}
          disabled={saving}
          onChange={(event) => setKey(event.target.value)}
          className="w-full rounded-md border border-border bg-surface p-2 text-sm"
        />
        <div className="flex gap-2">
          <button type="submit" disabled={saving || !key.trim()} className="rounded-md border border-border px-3 py-2 text-sm">保存 Key</button>
          {keyConfigured && <button type="button" disabled={saving} className="rounded-md px-3 py-2 text-sm" onClick={() => { void commit('', true); }}>移除 Key</button>}
        </div>
      </form>
      {notice && <p role="status" className="text-sm">{notice}</p>}
      <p className="text-sm text-secondary">发给 GPT 的内容会发送到供销社。医疗相关测试请勿使用真实患者资料。</p>
    </section>
  );
}
