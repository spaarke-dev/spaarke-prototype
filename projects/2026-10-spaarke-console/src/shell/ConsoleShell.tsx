import * as React from "react";
import { Button, Tooltip, makeStyles, mergeClasses, shorthands, tokens } from "@fluentui/react-components";
import { PanelLeftExpandRegular, PanelRightExpandRegular, SparkleRegular, BriefcaseRegular } from "@fluentui/react-icons";
import { useConsole } from "../model/store";
import { AssistantPane } from "../assistant/AssistantPane";
import { WorkspacePane } from "../workspace/WorkspacePane";
import { ContextPane } from "../context/ContextPane";
import { DecisionDialog, DecisionPanel, StagedReview } from "../decision/containers";
import { TopBar } from "./TopBar";
import { KitView } from "../kit/KitView";
import { DecisionWizard } from "../wizard/DecisionWizard";
import { EmailWizard } from "../email/EmailWizard";
import { AdminView } from "../admin/AdminView";

const useStyles = makeStyles({
  app: { height: "100vh", display: "flex", flexDirection: "column", backgroundColor: tokens.colorNeutralBackground3, color: tokens.colorNeutralForeground1 },
  panes: { flex: 1, minHeight: 0, display: "grid", gap: tokens.spacingHorizontalS, ...shorthands.padding(tokens.spacingVerticalS) },
  pane: { minWidth: 0, minHeight: 0, backgroundColor: tokens.colorNeutralBackground1, borderRadius: tokens.borderRadiusLarge,
    ...shorthands.border("1px", "solid", tokens.colorNeutralStroke2), overflow: "hidden" },
  decide: { ...shorthands.border("1px", "solid", tokens.colorBrandStroke1) },
  kit: { flex: 1, minHeight: 0 },
  strip: { display: "flex", flexDirection: "column", alignItems: "center", gap: tokens.spacingVerticalS, paddingTop: tokens.spacingVerticalS },
});

export const ConsoleShell: React.FC<{ dark: boolean; setDark: (v: boolean) => void }> = ({ dark, setDark }) => {
  const s = useStyles();
  const { state, dispatch } = useConsole();
  const panel = state.active?.container === "panel";
  const left = state.assistantCollapsed ? "48px" : "minmax(280px, 340px)";
  const right = state.contextCollapsed && !panel ? "48px" : panel ? "minmax(360px, 440px)" : "minmax(320px, 400px)";

  return (
    <div className={s.app}>
      <TopBar dark={dark} setDark={setDark} />
      {state.kitOpen ? <main className={s.kit}><KitView /></main> : state.adminOpen && state.layout === "v3" ? <main className={s.kit}><AdminView /></main> : (
      <main className={s.panes} style={{ gridTemplateColumns: `${left} minmax(520px, 1fr) ${right}` }}>
        <div className={s.pane}>
          {state.assistantCollapsed ? (
            <div className={s.strip}>
              <Tooltip content="Show Assistant" relationship="label">
                <Button appearance="subtle" icon={<PanelLeftExpandRegular />} onClick={() => dispatch({ type: "set", patch: { assistantCollapsed: false } })} />
              </Tooltip>
              <SparkleRegular aria-hidden />
            </div>
          ) : <AssistantPane />}
        </div>
        <div className={s.pane}><WorkspacePane /></div>
        <div className={mergeClasses(s.pane, panel && s.decide)}>
          {panel ? <DecisionPanel /> : state.contextCollapsed ? (
            <div className={s.strip}>
              <Tooltip content="Show Context" relationship="label">
                <Button appearance="subtle" icon={<PanelRightExpandRegular />} onClick={() => dispatch({ type: "set", patch: { contextCollapsed: false } })} />
              </Tooltip>
              <BriefcaseRegular aria-hidden />
            </div>
          ) : <ContextPane />}
        </div>
      </main>)}
      <DecisionDialog />
      <StagedReview />
      <DecisionWizard />
      <EmailWizard />
    </div>
  );
};
