import React from "react";
import Tree from "react-d3-tree";
import { astToTree } from "../utils/ASTtoTree";

const ASTTree = ({ ast, highlightPath }) => {
  if (!ast) {
    return (
      <div className="h-full flex items-center justify-center text-slate-400">
        Generate AST to visualize
      </div>
    );
  }

  // ✅ Convert backend highlightPath → Set
  const highlightSet = new Set(
    highlightPath.map(
      n => `${n.type}:${n.loc.start.line}-${n.loc.end.line}`
    )
  );

  const treeData = astToTree(ast, highlightSet);

  return (
    <Tree
      data={treeData}
      orientation="vertical"
      translate={{ x: 500, y: 80 }}
      nodeSize={{ x: 260, y: 120 }}
      separation={{ siblings: 1.4, nonSiblings: 2 }}
      renderCustomNodeElement={renderNode}
      styles={{
        links: {
          stroke: "#64748b",
          strokeWidth: 2
        }
      }}
    />
  );
};

export default ASTTree;

/* 🎨 Custom Node Renderer */
function renderNode({ nodeDatum }) {
  return (
    <g>
      <rect
        width="220"
        height="70"
        x="-110"
        y="-35"
        rx="10"
        color="white"
        className={
          nodeDatum.highlight
            ? "fill-red-600 stroke-red-300 stroke-2 text-white"
            : "fill-slate-700 stroke-slate-500 stroke-2 text-white"
        }
      />
      <text
        x="0"
        y="-8"
        textAnchor="middle"
        className="fill-white text-white text-sm font-semibold"
      >
        {nodeDatum.name}
      </text>
      {nodeDatum.attributes?.line && (
        <text
          x="0"
          y="14"
          textAnchor="middle"
          className="fill-slate-300 text-xs text-white"
        >
          {nodeDatum.attributes.line}
        </text>
      )}
    </g>
  );
}
