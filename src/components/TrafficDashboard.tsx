"use client";

import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { useState } from "react";
import type { getTraffic } from "@/server/traffic";

type Props = {
  traffic: Awaited<ReturnType<typeof getTraffic>>;
  apps: { slug: string; title: string }[];
  today: string;
};
const columns = [["view", "Page views"], ["download", "Download clicks"], ["file", "Game files"], ["guide", "Guides"], ["source", "Source clicks"]] as const;
const dateText = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });
const label = (day: string) => dateText.format(new Date(day));
const amount = (n: number) => n.toLocaleString("en-US");

export function TrafficDashboard({ traffic, apps, today }: Props) {
  const days = Array.from({ length: 30 }, (_, i) => new Date(Date.parse(today) - i * 86400000).toISOString().slice(0,10));
  const [scope, setScope] = useState("*");
  const [period, setPeriod] = useState("30");
  const [date, setDate] = useState(today);
  const visible = period === "today" ? [today] : period === "yesterday" ? [days[1]] :
    period === "day" ? [date] : days.slice(0, Number(period));
  const rows = traffic.filter(row => visible.includes(row.day));
  function summary(slug: string, day?: string) {
    const subset = rows.filter(r => (!day || day === r.day) && (r.slug === slug || (slug === "*" && r.kind !== "visitor")));
    const visitors = subset.find(r => r.kind === "visitor")?.count;
    const counts = columns.map(([kind]) => subset.reduce((n, r) => r.kind === kind ? n + r.count : n, 0));
    return { visitors: visitors ? amount(visitors) : counts[0] ? "—" : "0", counts };
  }
  const totals = summary(scope);
  const series = visible.map(day => ({ day, ...summary(scope, day) }));
  const current = series[0];
  const peak = Math.max(1, ...series.flatMap(row => row.counts.slice(0, 2)));
  const versions = new Map<string, number>();
  for (const row of rows) {
    if (row.kind !== "download" || (scope !== "*" && scope !== row.slug)) continue;
    const key = (apps.find(app => app.slug === row.slug)?.title ?? row.slug) + " · " + row.version;
    versions.set(key, (versions.get(key) ?? 0) + row.count);
  }
  return <>
    <section className="panel studio-panel activity">
      <div className="studio-head">
        <h2>{visible.length === 1 ? (period === "today" ? "Today · " : period === "yesterday" ? "Yesterday · " : "") + label(visible[0])
          : label(visible[visible.length - 1]) + " – " + label(today)} UTC</h2>
        <select aria-label="Filter activity by app" value={scope} onChange={e => setScope(e.target.value)}>
          <option value="*">Entire Hub</option>
          {apps.map(a => <option key={a.slug} value={a.slug}>{a.title}</option>)}
        </select>
      </div>
      <div className="periods">
        {[["today","Today"],["yesterday","Yesterday"],["7","7 days"],["30","30 days"]].map(([key, title]) =>
          <button key={key} type="button" aria-pressed={key === period} onClick={() => setPeriod(key)}>{title}</button>)}
        <select aria-label="Choose a date" value={period === "day" ? date : ""} onChange={e => { setDate(e.target.value); setPeriod("day"); }}>
          <option value="" disabled>Choose date</option>
          {days.map(d => <option key={d} value={d}>{label(d)}</option>)}
        </select>
      </div>
      <div className="metric-grid">
        <div className="panel metric"><span>Est. visitors</span><strong>{current.visitors}</strong>
          <small>{visible.length > 1 ? "Today" : label(current.day)}</small></div>
        {columns.slice(0,3).map(([kind,title],i) => <div key={kind} className="panel metric">
          <span>{title}</span><strong>{amount(totals.counts[i])}</strong>
          <small>{visible.length > 1 ? amount(current.counts[i]) + " today" : label(current.day)}</small>
        </div>)}
      </div>
      {visible.length > 1 && <>
        <div className="studio-head">
          <h2>Daily activity</h2>
          <div className="activity-key"><span>Page views</span><span>Download clicks</span></div>
        </div>
        <div className="activity-plot">
          <ResponsiveContainer width="100%" height={225} minWidth={0}>
            <BarChart data={[...series].reverse()} barGap={1} margin={{top:8,right:10,left:0,bottom:0}}>
              <CartesianGrid vertical={false} stroke="var(--border)" />
              <XAxis dataKey="day" tickFormatter={d => label(d).split(",")[0]} minTickGap={16}
                tick={{fontSize:11,fill:"var(--muted)"}} tickLine={false} axisLine={false} />
              <YAxis allowDecimals={false} width={38} tickLine={false} axisLine={false}
                tick={{fontSize:11,fill:"var(--muted)"}} tickFormatter={n => n.toLocaleString("en-US",{notation:"compact"})} />
              <Tooltip cursor={{fill:"var(--accent-border)",opacity:0.35}} isAnimationActive={false}
                content={({active,label:day}) => {
                  const row = active && series.find(entry => entry.day === day);
                  if (!row) return null;
                  return <div className="activity-tip">
                    <strong>{label(row.day)} UTC</strong>
                    <div>Est. visitors <b>{row.visitors}</b></div>
                    {columns.map(([key,name],i) => <div key={key}>{name} <b>{amount(row.counts[i])}</b></div>)}
                  </div>;
                }} />
              <Bar dataKey="counts[0]" name="Page views" fill="var(--views)" radius={[3,3,0,0]} isAnimationActive={false} />
              <Bar dataKey="counts[1]" name="Download clicks" fill="var(--clicks)" radius={[3,3,0,0]} isAnimationActive={false} />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <p className="help">Hover or tap a day for details. Today’s figures are still growing.</p>
      </>}
      <p className="help">Download clicks track visits to the file host. Completed transfers aren’t reported.</p>
    </section>
    <details className="panel studio-panel activity-details">
      <summary>Detailed analytics</summary>
      <p className="help">Visitors are estimated per UTC day using network and browser information. A dash means no estimate was recorded.</p>
      <p>Guides {amount(totals.counts[3])} · Source clicks {amount(totals.counts[4])}</p>
    {visible.length > 1 && <section className="panel studio-panel"><h2>Daily breakdown</h2>
      <div className="table-scroll"><table><thead><tr><th>Date (UTC)</th><th>Est. visitors</th>{columns.map(([k,title]) => <th key={k}>{title}</th>)}</tr></thead>
      <tbody>{series.map(row => <tr key={row.day}>
        <td><button className="day-link" onClick={() => { setDate(row.day); setPeriod("day"); }}>{label(row.day)}</button></td>
        <td>{row.visitors}</td>{row.counts.map((n,i) => <td key={i}>{amount(n)}{i < 2 && <div className="traffic-bar" style={{width: (n/peak*100)+"%"}} />}</td>)}
      </tr>)}</tbody></table></div></section>}
    <section className="panel studio-panel"><h2>Downloads by version</h2>
      {versions.size ? <div className="table-scroll"><table><thead><tr><th>Release</th><th>Clicks</th></tr></thead>
        <tbody>{[...versions].sort((a,b) => b[1]-a[1]).map(([key,n]) => <tr key={key}><td>{key}</td><td>{amount(n)}</td></tr>)}</tbody>
      </table></div> : <p>No download clicks for this period.</p>}
    </section>
    </details>
    {scope === "*" && <section className="panel studio-panel"><h2>Activity by app</h2><div className="table-scroll"><table>
      <thead><tr><th>App</th>{columns.map(([k,title]) => <th key={k}>{title}</th>)}</tr></thead>
      <tbody>{apps.map(app => <tr key={app.slug}><td><button className="day-link" onClick={() => setScope(app.slug)}>{app.title}</button></td>
        {summary(app.slug).counts.map((n,i) => <td key={i}>{amount(n)}</td>)}</tr>)}</tbody>
    </table></div></section>}
  </>;
}
