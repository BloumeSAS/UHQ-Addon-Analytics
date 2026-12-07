import { useAddon } from '../../context';
import { useT } from '../../i18n';
import { useStat } from '../../lib/api';
import { fmtNum } from '../../lib/format';
import { Badge, Card, Empty, ErrorBox, Loading, Notice } from '../../components/ui';
import type { PageProps } from './types';

/** Taux de réussite par site cible et par catégorie (blocages détectés en HTTP clair uniquement : taux maximal). */
export default function Targets({ days, nonce }: PageProps) {
  const { token, lang } = useAddon();
  const t = useT();
  const res = useStat<any[]>(token, 'targets', { days }, { nonce });
  if (res.loading && !res.data) return <Loading />;
  if (res.error) return <ErrorBox message={res.error} onRetry={res.reload} />;
  const rows = res.data ?? [];
  const n = (x: number) => fmtNum(x, lang);
  return (
    <div className="space-y-4">
      <Notice>{t('targets.note')}</Notice>
      <Card title={t('tab.targets')} pad={false}>
        {rows.length === 0 ? (
          <Empty />
        ) : (
          <table className="tbl">
            <thead>
              <tr><th>{t('targets.host')}</th><th>{t('targets.pool')}</th><th>{t('targets.requests')}</th><th>{t('targets.blocked')}</th><th>{t('targets.success')}</th></tr>
            </thead>
            <tbody>
              {rows.map((r, i) => (
                <tr key={i}>
                  <td>{r.hostname}</td>
                  <td>{r.pool ?? '—'}</td>
                  <td>{n(r.requests)}</td>
                  <td>{n(r.blocked)}</td>
                  <td><Badge tone={r.successPct >= 98 ? 'good' : r.successPct >= 90 ? 'warn' : 'bad'}>{r.successPct} %</Badge></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Card>
    </div>
  );
}
