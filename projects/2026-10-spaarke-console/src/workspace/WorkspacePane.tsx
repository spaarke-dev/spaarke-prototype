import * as React from "react";
import {
  Menu, MenuButton, MenuItemRadio, MenuList, MenuPopover, MenuTrigger, Switch, Tab, TabList, Tooltip,
  makeStyles, shorthands, tokens,
} from "@fluentui/react-components";
import { GroupListRegular } from "@fluentui/react-icons";
import type { GroupBy } from "../model/types";
import { rankOpen } from "../model/derive";
import { useConsole, type WorkspaceTab } from "../model/store";
import { WorklistView } from "./WorklistView";
import { WorklistV2 } from "./WorklistV2";
import { WorklistV3 } from "./WorklistV3";
import { EmailReviewView } from "../email/EmailReviewView";
import { ReviewView } from "../review/ReviewView";
import { DecisionRecordView, PoliciesView } from "./RecordAndPolicies";

const useStyles = makeStyles({
  pane: { display: "flex", flexDirection: "column", height: "100%", minHeight: 0 },
  head: { display: "flex", alignItems: "center", gap: tokens.spacingHorizontalM, minHeight: "44px", flexWrap: "wrap",
    ...shorthands.padding(0, tokens.spacingHorizontalM), ...shorthands.borderBottom("1px", "solid", tokens.colorNeutralStroke2) },
  spacer: { flex: 1 },
  tools: { display: "flex", alignItems: "center", gap: tokens.spacingHorizontalS },
  body: { flex: 1, minHeight: 0, overflowY: "auto" },
  bodyFixed: { flex: 1, minHeight: 0, overflowY: "hidden" },
});

const GROUP_LABEL: Record<GroupBy, string> = { matter: "Matter", flag: "Flag", communication: "Communication" };

export const WorkspacePane: React.FC = () => {
  const s = useStyles();
  const { state, dispatch } = useConsole();
  const v3 = state.layout === "v3";
  const open = rankOpen(state.flags, state.matters).length + (v3 ? rankOpen(state.flags, state.matters, "Do").length : 0);
  const emails = state.emails.filter((e) => e.status === "To review").length;
  // v2 reviews inside this pane; v3 decides in the wizard modal, over the list.
  const inPaneReview = !!state.review && state.layout === "v2";
  return (
    <div className={s.pane}>
      <div className={s.head}>
        <TabList selectedValue={state.workspaceTab} onTabSelect={(_e, d) => dispatch({ type: "set", patch: { workspaceTab: d.value as WorkspaceTab } })}
          aria-label="Workspace views">
          <Tab value="worklist" onClick={() => inPaneReview && dispatch({ type: "review-close" })}>Worklist ({open})</Tab>
          {v3 && <Tab value="email">Email Review ({emails})</Tab>}
          <Tab value="record">Decision Record</Tab>
          <Tab value="policies">Rules</Tab>
        </TabList>
        <div className={s.spacer} />
        {state.workspaceTab === "worklist" && !inPaneReview && (
          <div className={s.tools}>
            <Tooltip content="Same rows, same order — with or without the briefing narrative" relationship="description">
              <Switch label="Narrative" checked={state.narrative} onChange={(_e, d) => dispatch({ type: "set", patch: { narrative: d.checked } })} />
            </Tooltip>
            {state.layout === "v1" && <Menu checkedValues={{ group: [state.groupBy] }}
              onCheckedValueChange={(_e, d) => dispatch({ type: "set", patch: { groupBy: d.checkedItems[0] as GroupBy } })}>
              <MenuTrigger disableButtonEnhancement>
                <MenuButton size="small" appearance="subtle" icon={<GroupListRegular />}>Rows: {GROUP_LABEL[state.groupBy]}</MenuButton>
              </MenuTrigger>
              <MenuPopover>
                <MenuList>
                  <MenuItemRadio name="group" value="matter" secondaryContent="recommended">One row per matter</MenuItemRadio>
                  <MenuItemRadio name="group" value="flag">One row per flag</MenuItemRadio>
                  <MenuItemRadio name="group" value="communication">One row per communication</MenuItemRadio>
                </MenuList>
              </MenuPopover>
            </Menu>}
          </div>
        )}
      </div>
      <div className={inPaneReview && state.workspaceTab === "worklist" ? s.bodyFixed : s.body} key={state.workspaceTab}>
        {state.workspaceTab === "worklist" && (inPaneReview ? <ReviewView /> : state.layout === "v1" ? <WorklistView /> : v3 ? <WorklistV3 /> : <WorklistV2 />)}
        {state.workspaceTab === "email" && v3 && <EmailReviewView />}
        {state.workspaceTab === "record" && <DecisionRecordView />}
        {state.workspaceTab === "policies" && <PoliciesView />}
      </div>
    </div>
  );
};
