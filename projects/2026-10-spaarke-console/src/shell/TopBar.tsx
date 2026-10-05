import * as React from "react";
import {
  Avatar, Button, Caption1, Combobox, Divider, Menu, MenuButton, MenuDivider, MenuGroup, MenuGroupHeader, MenuItem,
  MenuItemRadio, MenuList, MenuPopover, MenuTrigger, Option, Popover, PopoverSurface, PopoverTrigger, Switch, Text,
  makeStyles, shorthands, tokens,
} from "@fluentui/react-components";
import {
  ArrowRepeatAllRegular, ArrowSyncCircleRegular, BeakerRegular, CheckmarkCircleRegular, DatabaseRegular, DatabaseWarningRegular,
  MailInboxRegular, PlugDisconnectedRegular, SearchRegular, SettingsRegular, ShapesRegular, ShieldCheckmarkRegular, WarningRegular, WeatherMoonRegular, WeatherSunnyRegular,
} from "@fluentui/react-icons";
import type { DecisionSurface } from "../model/types";
import { ME, SOURCES } from "../model/mockData";
import { relative } from "../model/format";
import { useConsole, type Layout } from "../model/store";
import { useToast } from "../decision/useDecide";

const useStyles = makeStyles({
  bar: { display: "flex", alignItems: "center", gap: tokens.spacingHorizontalM, height: "48px", flexShrink: 0,
    ...shorthands.padding(0, tokens.spacingHorizontalL), backgroundColor: tokens.colorNeutralBackground1,
    ...shorthands.borderBottom("1px", "solid", tokens.colorNeutralStroke2) },
  brand: { display: "flex", alignItems: "baseline", gap: tokens.spacingHorizontalXS, whiteSpace: "nowrap" },
  brandMark: { color: tokens.colorBrandForeground1, alignSelf: "center", fontSize: "20px" },
  search: { flex: 1, display: "flex", justifyContent: "center", minWidth: 0 },
  combo: { width: "min(460px, 100%)", minWidth: "160px" },
  right: { display: "flex", alignItems: "center", gap: tokens.spacingHorizontalS },
  pop: { width: "380px", display: "flex", flexDirection: "column", gap: tokens.spacingVerticalS },
  src: { display: "grid", gridTemplateColumns: "20px minmax(0, 1fr)", gap: tokens.spacingHorizontalS, alignItems: "start" },
  ok: { color: tokens.colorStatusSuccessForeground1 },
  warn: { color: tokens.colorStatusWarningForeground1 },
  muted: { color: tokens.colorNeutralForeground3 },
});

const SURFACES: { value: DecisionSurface; label: string; hint: string }[] = [
  { value: "adaptive", label: "Adaptive", hint: "recommended — dialog for external / financial effects, inline for internal" },
  { value: "dialog", label: "Dialog", hint: "every decision in a modal gate" },
  { value: "panel", label: "Side panel", hint: "the gate takes over the Context pane" },
  { value: "inline", label: "Inline", hint: "the row grows the gate in place" },
  { value: "stage", label: "Stage & commit", hint: "collect, then review each one" },
];

const Sources: React.FC = () => {
  const s = useStyles();
  const { state } = useConsole();
  const bad = SOURCES.filter((x) => x.freshness !== "fresh").length;
  return (
    <Popover withArrow positioning="below-end">
      <PopoverTrigger disableButtonEnhancement>
        <Button appearance="subtle" icon={bad ? <DatabaseWarningRegular /> : <DatabaseRegular />}>
          {SOURCES.length} sources{bad ? ` · ${bad} need attention` : ""}
        </Button>
      </PopoverTrigger>
      <PopoverSurface aria-label="Source freshness">
        <div className={s.pop}>
          <Text weight="semibold">Sources and freshness</Text>
          <Caption1 className={s.muted}>Last evaluation {relative(state.run.at, state.clock)} · run {state.run.id}. A stale source shows as a gap wherever it is used — never as zero.</Caption1>
          {SOURCES.map((x) => (
            <div key={x.id} className={s.src}>
              {x.freshness === "fresh" ? <CheckmarkCircleRegular className={s.ok} /> : x.freshness === "stale" ? <WarningRegular className={s.warn} /> : <PlugDisconnectedRegular className={s.warn} />}
              <div>
                <Text size={200} weight="semibold" block>{x.name}</Text>
                <Caption1 className={s.muted} block>
                  {x.holds} · {x.mode} · {x.freshness === "unbound" ? "not connected" : `last ${relative(x.lastSync, state.clock)}, expected ${x.cadence}`}
                </Caption1>
                {x.note && <Caption1 className={s.warn} block>{x.note}</Caption1>}
              </div>
            </div>
          ))}
        </div>
      </PopoverSurface>
    </Popover>
  );
};

export const TopBar: React.FC<{ dark: boolean; setDark: (v: boolean) => void }> = ({ dark, setDark }) => {
  const s = useStyles();
  const { state, dispatch } = useConsole();
  const toast = useToast();
  const [q, setQ] = React.useState("");
  const current = SURFACES.find((x) => x.value === state.surface)!;
  const matches = state.matters.filter((m) => `${m.number} ${m.name} ${m.firm}`.toLowerCase().includes(q.toLowerCase()));

  return (
    <header className={s.bar}>
      <div className={s.brand}>
        <ShieldCheckmarkRegular className={s.brandMark} aria-hidden />
        <Text weight="semibold" size={400}>Spaarke</Text>
        <Text size={400}>Console</Text>
      </div>
      <Divider vertical style={{ height: 24, flexGrow: 0 }} />
      <div className={s.search}>
        <Combobox className={s.combo} aria-label="Find a matter" placeholder="Find a matter, firm or number…" freeform
          expandIcon={<SearchRegular />} value={q} onChange={(e) => setQ(e.target.value)}
          onOptionSelect={(_e, d) => { if (d.optionValue) { dispatch({ type: "select-matter", matterId: d.optionValue, tab: "overview" }); setQ(""); } }}>
          {matches.map((m) => (
            <Option key={m.id} value={m.id} text={`${m.number} · ${m.name}`}>{m.number} · {m.name} — {m.firm}</Option>
          ))}
        </Combobox>
      </div>
      <div className={s.right}>
        <Sources />
        {state.layout === "v3" && (
          <Button appearance={state.adminOpen ? "primary" : "subtle"} icon={<SettingsRegular />} aria-pressed={state.adminOpen}
            onClick={() => dispatch({ type: "set", patch: { adminOpen: !state.adminOpen, kitOpen: false } })}>
            Admin
          </Button>
        )}
        {state.layout === "v1" && <Menu checkedValues={{ surface: [state.surface] }}
          onCheckedValueChange={(_e, d) => dispatch({ type: "set", patch: { surface: d.checkedItems[0] as DecisionSurface } })}>
          <MenuTrigger disableButtonEnhancement>
            <MenuButton appearance="outline" icon={<ShieldCheckmarkRegular />}>Decide in: {current.label}</MenuButton>
          </MenuTrigger>
          <MenuPopover>
            <MenuList>
              <MenuGroup>
                <MenuGroupHeader>Where the confirmation gate opens</MenuGroupHeader>
                {SURFACES.map((x) => (
                  <MenuItemRadio key={x.value} name="surface" value={x.value} secondaryContent={x.hint}>{x.label}</MenuItemRadio>
                ))}
              </MenuGroup>
            </MenuList>
          </MenuPopover>
        </Menu>}
        <Menu checkedValues={{ layout: [state.layout] }}
          onCheckedValueChange={(_e, d) => d.name === "layout" && dispatch({ type: "set", patch: { layout: d.checkedItems[0] as Layout, kitOpen: false } })}>
          <MenuTrigger disableButtonEnhancement>
            <MenuButton appearance="subtle" icon={<BeakerRegular />}>Prototype</MenuButton>
          </MenuTrigger>
          <MenuPopover>
            <MenuList>
              <MenuGroup>
                <MenuGroupHeader>Layout</MenuGroupHeader>
                <MenuItemRadio name="layout" value="v3" secondaryContent="wizard · Do lane · Email Review · Admin">v4 — wizard, lanes, admin</MenuItemRadio>
                <MenuItemRadio name="layout" value="v2" secondaryContent="review in the Workspace pane">v2 — in-pane review</MenuItemRadio>
                <MenuItemRadio name="layout" value="v1" secondaryContent="first draft, five decision hosts">v1 — detailed</MenuItemRadio>
              </MenuGroup>
              <MenuItem icon={<ShapesRegular />} onClick={() => dispatch({ type: "set", patch: { kitOpen: !state.kitOpen, adminOpen: false } })}>
                {state.kitOpen ? "Close component kit" : "Component kit"}
              </MenuItem>
              <MenuDivider />
              <MenuGroup>
                <MenuGroupHeader>Scenarios — things that happen elsewhere</MenuGroupHeader>
                <MenuItem icon={<ArrowSyncCircleRegular />} secondaryContent="Meridian budget revised in MDA"
                  onClick={() => {
                    const open = state.flags.some((f) => f.id === "SIG-20940" && f.status === "Open");
                    dispatch({ type: "sweep" });
                    toast("Re-evaluation run #2292", open ? "1 flag cleared on its own (Meridian Health). No Decision Record — no one decided." : "Nothing to clear — that flag is already closed.");
                  }}>
                  Run re-evaluation sweep
                </MenuItem>
                <MenuItem icon={<MailInboxRegular />} secondaryContent="links a reply to INQ-0039"
                  onClick={() => {
                    const open = state.flags.some((f) => f.id === "SIG-20902" && f.status === "Open");
                    dispatch({ type: "reply-arrives" });
                    toast("Reply linked to INQ-0039", open ? "The SLA flag cleared on its own; the inquiry now awaits a typed outcome." : "The SLA flag was already closed.");
                  }}>
                  D. Pryce replies
                </MenuItem>
              </MenuGroup>
              <MenuDivider />
              <MenuItem icon={<ArrowRepeatAllRegular />} onClick={() => dispatch({ type: "reset" })}>Reset demo data</MenuItem>
            </MenuList>
          </MenuPopover>
        </Menu>
        <Switch checked={dark} onChange={(_e, d) => setDark(d.checked)} aria-label="Dark mode"
          label={dark ? <WeatherMoonRegular /> : <WeatherSunnyRegular />} labelPosition="before" />
        <Avatar name={ME.name} size={28} color="colorful" aria-label={`${ME.name}, ${ME.role}`} />
      </div>
    </header>
  );
};
