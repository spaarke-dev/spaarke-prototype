// "Next steps" card grid — a visual mirror of the shared FollowOnGrid (Spaarke.UI.Components/WizardFollowOns), the one
// the Create New Matter wizard uses. Selecting a card adds a step to the wizard; clearing it removes the step.
// In production use FollowOnGrid itself, as-is (see HANDOFF.md for the canonicalOrder detail that keeps Confirm last).
import * as React from "react";
import { Card, Text, makeStyles, mergeClasses, shorthands, tokens } from "@fluentui/react-components";
import { CheckboxCheckedRegular, CheckboxUncheckedRegular } from "@fluentui/react-icons";

export interface FollowOnCard {
  id: string;
  label: string;
  description: string;
  icon: React.ReactElement;
}

const useStyles = makeStyles({
  root: { display: "flex", flexDirection: "column", gap: tokens.spacingVerticalL },
  head: { display: "flex", flexDirection: "column", gap: tokens.spacingVerticalXS },
  title: { color: tokens.colorNeutralForeground1 },
  subtitle: { color: tokens.colorNeutralForeground3 },
  row: { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: tokens.spacingHorizontalM },
  card: { cursor: "pointer", display: "flex", flexDirection: "column", gap: tokens.spacingVerticalS, ...shorthands.padding(tokens.spacingVerticalL),
    ...shorthands.border("2px", "solid", tokens.colorNeutralStroke1), backgroundColor: tokens.colorNeutralBackground1, borderRadius: tokens.borderRadiusMedium,
    userSelect: "none", boxShadow: "none",
    ":hover": { ...shorthands.borderColor(tokens.colorBrandStroke1), backgroundColor: tokens.colorNeutralBackground1Hover } },
  cardOn: { ...shorthands.borderColor(tokens.colorBrandStroke1), backgroundColor: tokens.colorBrandBackground2,
    ":hover": { ...shorthands.borderColor(tokens.colorBrandStroke1), backgroundColor: tokens.colorBrandBackground2Hover } },
  top: { display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: tokens.spacingHorizontalS },
  icon: { color: tokens.colorBrandForeground1, display: "flex", fontSize: "20px" },
  iconOff: { color: tokens.colorNeutralForeground3 },
  box: { color: tokens.colorBrandForeground1, display: "flex" },
  boxOff: { color: tokens.colorNeutralForeground3 },
  label: { color: tokens.colorNeutralForeground1, marginTop: tokens.spacingVerticalXS },
  desc: { color: tokens.colorNeutralForeground2 },
  empty: { color: tokens.colorNeutralForeground3, textAlign: "center", paddingTop: tokens.spacingVerticalS },
});

export const FollowOnGrid: React.FC<{
  cards: FollowOnCard[];
  selected: string[];
  onToggle: (id: string) => void;
  title?: string;
  subtitle: string;
  emptyHint: string;
}> = ({ cards, selected, onToggle, title = "Next steps", subtitle, emptyHint }) => {
  const s = useStyles();
  return (
    <div className={s.root}>
      <div className={s.head}>
        <Text as="h2" size={500} weight="semibold" className={s.title}>{title}</Text>
        <Text size={200} className={s.subtitle}>{subtitle}</Text>
      </div>
      <div className={s.row} role="group" aria-label="Follow-on actions">
        {cards.map((c) => {
          const on = selected.includes(c.id);
          return (
            <Card key={c.id} className={mergeClasses(s.card, on && s.cardOn)} role="checkbox" aria-checked={on} tabIndex={0}
              aria-label={`${c.label}: ${c.description}`} onClick={() => onToggle(c.id)}
              onKeyDown={(e) => { if (e.key === " " || e.key === "Enter") { e.preventDefault(); onToggle(c.id); } }}>
              <div className={s.top}>
                <span className={mergeClasses(s.icon, !on && s.iconOff)} aria-hidden>{c.icon}</span>
                <span className={mergeClasses(s.box, !on && s.boxOff)} aria-hidden>
                  {on ? <CheckboxCheckedRegular fontSize={22} /> : <CheckboxUncheckedRegular fontSize={22} />}
                </span>
              </div>
              <Text size={300} weight="semibold" className={s.label}>{c.label}</Text>
              <Text size={200} className={s.desc}>{c.description}</Text>
            </Card>
          );
        })}
      </div>
      {selected.length === 0 && <Text size={200} className={s.empty}>{emptyHint}</Text>}
    </div>
  );
};
