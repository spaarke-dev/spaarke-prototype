import * as React from "react";
import { Text, makeStyles, mergeClasses, tokens } from "@fluentui/react-components";
import type { Segment } from "../model/types";
import { ClauseMark } from "./bits";

const useStyles = makeStyles({
  seg: { whiteSpace: "normal" },
  mark: { display: "inline-flex", verticalAlign: "text-top", marginLeft: "2px", marginRight: "2px" },
  clamp: { display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" },
  muted: { color: tokens.colorNeutralForeground3 },
});

/** The row sentence, with each claim visibly tied to the clause that tested it. */
export const Sentence: React.FC<{ segments: Segment[]; marks?: boolean; clamp?: boolean; muted?: boolean; size?: 300 | 400 }> = ({
  segments, marks = true, clamp, muted, size = 300,
}) => {
  const s = useStyles();
  return (
    <Text size={size} className={mergeClasses(clamp && s.clamp, muted && s.muted)}>
      {segments.map((seg, i) => (
        <React.Fragment key={i}>
          <span className={s.seg}>{seg.text}</span>
          {marks && seg.clause && <span className={s.mark}><ClauseMark id={seg.clause} /></span>}
        </React.Fragment>
      ))}
    </Text>
  );
};
