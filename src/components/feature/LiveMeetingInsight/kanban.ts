import go from "gojs";
import { useEffect, useState } from "react";
import { KanbanDataModel } from "./data";

const colorMap = {
  columnColor: "#f1f1f1",
  addNewItem: "#6FB583",
  cellBackground: "white",
  cellBorder: "#CCCCCC",
  cellTextColor: "#000",
};

type StatusColor = {
  keyName: string;
  color: string;
  index: number;
};

// color are use indexing based from data
const statusColor: StatusColor[] = [
  {
    keyName: "Halted",
    color: "#CC293D",
    index: 0,
  },
  {
    keyName: "Completed",
    color: "#009CCC",
    index: 2,
  },
  {
    keyName: "In Progress",
    color: "#FFD700",
    index: 1,
  },
];

function initKanbanBoard(id: string) {
  class PoolLayout extends go.GridLayout {
    MINLENGTH: number;
    MINBREADTH: number;
    constructor() {
      super();
      this.MINLENGTH = 200; // this controls the minimum length of any swimlane
      this.MINBREADTH = 100; // this controls the minimum breadth of any non-collapsed swimlane
      this.cellSize = new go.Size(1, 1);
      this.wrappingColumn = Infinity;
      this.wrappingWidth = Infinity;
      this.spacing = new go.Size(0, 0);
      this.alignment = go.GridLayout.Position;
    }

    doLayout(coll: any) {
      const diagram = this.diagram;
      if (diagram === null) return;
      diagram.startTransaction("PoolLayout");
      // make sure all of the Group Shapes are big enough
      const minlen = this.computeMinPoolLength();
      diagram.findTopLevelGroups().each((lane) => {
        if (!(lane instanceof go.Group)) return;
        const shape = lane.selectionObject;
        if (shape !== null) {
          // change the desiredSize to be big enough in both directions
          const sz = this.computeLaneSize(lane);
          shape.width = !isNaN(shape.width)
            ? Math.max(shape.width, sz.width)
            : sz.width;
          // if you want the height of all of the lanes to shrink as the maximum needed height decreases:
          shape.height = minlen;
          // if you want the height of all of the lanes to remain at the maximum height ever needed:
          //shape.height = (isNaN(shape.height) ? minlen : Math.max(shape.height, minlen));
          const cell = lane.resizeCellSize;
          if (!isNaN(shape.width) && !isNaN(cell.width) && cell.width > 0)
            shape.width = Math.ceil(shape.width / cell.width) * cell.width;
          if (!isNaN(shape.height) && !isNaN(cell.height) && cell.height > 0)
            shape.height = Math.ceil(shape.height / cell.height) * cell.height;
        }
      });
      // now do all of the usual stuff, according to whatever properties have been set on this GridLayout
      super.doLayout(coll);
      diagram.commitTransaction("PoolLayout");
    }

    // compute the minimum length of the whole diagram needed to hold all of the Lane Groups
    computeMinPoolLength() {
      let len = this.MINLENGTH;
      myDiagram.findTopLevelGroups().each((lane: any) => {
        const holder = lane.placeholder;
        if (holder !== null) {
          const sz = holder.actualBounds;
          len = Math.max(len, sz.height);
        }
      });
      return len;
    }

    // compute the minimum size for a particular Lane Group
    computeLaneSize(lane: any) {
      // assert(lane instanceof go.Group);
      const sz = new go.Size(
        lane.isSubGraphExpanded ? this.MINBREADTH : 1,
        this.MINLENGTH
      );
      if (lane.isSubGraphExpanded) {
        const holder = lane.placeholder;
        if (holder !== null) {
          const hsz = holder.actualBounds;
          sz.width = Math.max(sz.width, hsz.width);
        }
      }
      // minimum breadth needs to be big enough to hold the header
      const hdr = lane.findObject("HEADER");
      if (hdr !== null) sz.width = Math.max(sz.width, hdr.actualBounds.width);
      return sz;
    }
  }
  let currentPart: any = {};
  // Since 2.2 you can also author concise templates with method chaining instead of GraphObject.make
  // For details, see https://gojs.net/latest/intro/buildingObjects.html
  const $ = go.GraphObject.make;

  const myDiagram = new go.Diagram(id, {
    // make sure the top-left corner of the viewport is occupied
    contentAlignment: go.Spot.TopLeft,
    // use a simple layout to stack the top-level Groups next to each other
    layout: $(PoolLayout),
    // disallow nodes to be dragged to the diagram's background
    mouseDrop: (e) => {
      e.diagram.currentTool.doCancel();
    },
    // a clipboard copied node is pasted into the original node's group (i.e. lane).
    "commandHandler.copiesGroupKey": true,
    // automatically re-layout the swim lanes after dragging the selection
    SelectionMoved: reLayoutDiagram, // this DiagramEvent listener is
    SelectionCopied: reLayoutDiagram, // defined above
    "undoManager.isEnabled": true,
    // allow TextEditingTool to start without selecting first
    "textEditingTool.starting": go.TextEditingTool.SingleClick,
  });

  // Customize the dragging tool:
  // When dragging a node set its opacity to 0.6 and move it to be in front of other nodes
  myDiagram.toolManager.draggingTool.doActivate = function () {
    // method override must be function, not =>
    go.DraggingTool.prototype.doActivate.call(this);
    currentPart.opacity = 0.6;
    currentPart.layerName = "Foreground";
  };

  myDiagram.toolManager.draggingTool.doDeactivate = function () {
    // method override must be function, not =>
    currentPart.opacity = 1;
    currentPart.layerName = "";
    go.DraggingTool.prototype.doDeactivate.call(this);
  };

  function colorMapper({ keyName, color, index }: StatusColor, startIndex = 1) {
    const newColorName = $(
      go.Panel,
      "Horizontal",
      { row: index + startIndex, alignment: go.Spot.Left },
      $(go.Shape, "Rectangle", {
        desiredSize: new go.Size(10, 10),
        fill: color,
        margin: 5,
      }),
      $(go.TextBlock, keyName, {
        font: "700 13px Droid Serif, sans-serif",
      })
    );

    return newColorName;
  }

  /**
   * This is called after nodes have been moved
   */
  function reLayoutDiagram() {
    myDiagram.selection.each((n) => n.invalidateLayout());
    myDiagram.layoutDiagram();
  }

  /**
   * Color Note to be used as priority indication
   */
  const noteColors = statusColor
    .sort((a, b) => a.index - b.index)
    .map((item) => item.color);

  /**
   * To get the note color based on the index (return last color if index is out of bound)
   * @param idx index
   * @returns node color based on index
   */
  function getNoteColor(idx: number) {
    return noteColors[Math.min(idx, noteColors.length - 1)];
  }

  myDiagram.nodeTemplate = $(
    go.Node,
    "Horizontal",
    new go.Binding("location", "loc", go.Point.parse).makeTwoWay(
      go.Point.stringify
    ),
    $(
      go.Shape,
      "Rectangle",
      {
        fill: getNoteColor(0),
        strokeWidth: 1,
        stroke: getNoteColor(0),
        width: 6,
        stretch: go.GraphObject.Vertical,
        alignment: go.Spot.Left,
        /**
         * if a user clicks the colored portion of a node, cycle through colors
         */
        click: (e: any, obj: any) => {
          myDiagram.startTransaction("Update node color");
          let newColor = parseInt(obj.part.data.color) + 1;
          if (newColor > noteColors.length - 1) newColor = 0;
          myDiagram.model.setDataProperty(obj.part.data, "color", newColor);
          myDiagram.commitTransaction("Update node color");
        },
      },
      new go.Binding("fill", "color", getNoteColor),
      new go.Binding("stroke", "color", getNoteColor)
    ),
    $(
      go.Panel,
      "Auto",
      $(go.Shape, "Rectangle", {
        fill: colorMap.cellBackground,
        stroke: colorMap.cellBorder,
      }),
      $(
        go.Panel,
        "Table",
        { width: 150, minSize: new go.Size(NaN, 50) },
        $(
          go.TextBlock,
          {
            name: "TEXT",
            margin: 6,
            font: "11px Lato, sans-serif",
            editable: true,
            stroke: colorMap.cellTextColor,
            maxSize: new go.Size(130, NaN),
            alignment: go.Spot.TopLeft,
            // padding: 5,
            // width : 100
          },
          new go.Binding("text", "text").makeTwoWay()
        )
      )
    )
  );

  /**
   * While dragging, highlight the dragged-over group
   */
  function highlightGroup(grp: any, show: boolean) {
    if (show) {
      const part = myDiagram.toolManager.draggingTool.currentPart;
      if (part?.containingGroup !== grp) {
        grp.isHighlighted = true;
        return;
      }
    }
    grp.isHighlighted = false;
  }

  myDiagram.groupTemplate = $(
    go.Group,
    "Vertical",
    {
      selectable: false,
      selectionObjectName: "SHAPE", // even though its not selectable, this is used in the layout
      layerName: "Background", // all lanes are always behind all nodes and links
      layout: $(
        go.GridLayout, // automatically lay out the lane's subgraph
        {
          wrappingColumn: 1,
          cellSize: new go.Size(1, 1),
          spacing: new go.Size(5, 5),
          alignment: go.GridLayout.Position,
          comparer: (a: any, b: any) => {
            // can re-order tasks within a lane
            const ay = a.location.y;
            const by = b.location.y;
            if (isNaN(ay) || isNaN(by)) return 0;
            if (ay < by) return -1;
            if (ay > by) return 1;
            return 0;
          },
        }
      ),
      click: (e, grp) => {
        // allow simple click on group to clear selection
        if (!e.shift && !e.control && !e.meta) e.diagram.clearSelection();
      },
      computesBoundsIncludingLocation: true,
      computesBoundsAfterDrag: true, // needed to prevent recomputing Group.placeholder bounds too soon
      handlesDragDropForMembers: true, // don't need to define handlers on member Nodes and Links
      mouseDragEnter: (e, grp, prev) => highlightGroup(grp, true),
      mouseDragLeave: (e, grp, next) => highlightGroup(grp, false),
      mouseDrop: (e, grp) => {
        // dropping a copy of some Nodes and Links onto this Group adds them to this Group
        // don't allow drag-and-dropping a mix of regular Nodes and Groups
        if (e.diagram.selection.all((n) => !(n instanceof go.Group))) {
          const ok = (grp as any).addMembers(
            (grp as any).diagram.selection,
            true
          );
          if (!ok) (grp as any).diagram.currentTool.doCancel();
        }
      },
      subGraphExpandedChanged: (grp: any) => {
        const shp = grp.selectionObject;
        if (grp.diagram.undoManager.isUndoingRedoing) return;
        if (grp.isSubGraphExpanded) {
          shp.width = grp.data.savedBreadth;
        } else {
          // remember the original width
          if (!isNaN(shp.width))
            grp.diagram.model.set(grp.data, "savedBreadth", shp.width);
          shp.width = NaN;
        }
      },
    },
    new go.Binding("location", "loc", go.Point.parse).makeTwoWay(
      go.Point.stringify
    ),
    new go.Binding("isSubGraphExpanded", "expanded").makeTwoWay(),
    // the lane header consisting of a TextBlock and an expander button
    $(
      go.Panel,
      "Horizontal",
      { name: "HEADER", alignment: go.Spot.Left },
      $("SubGraphExpanderButton", { margin: 5 }), // this remains always visible
      $(
        go.TextBlock, // the lane label
        {
          font: "15px Lato, sans-serif",
          editable: true,
          margin: new go.Margin(2, 0, 0, 0),
        },
        // this is hidden when the swimlane is collapsed
        new go.Binding("visible", "isSubGraphExpanded").ofObject(),
        new go.Binding("text").makeTwoWay()
      )
    ), // end Horizontal Panel
    $(
      go.Panel,
      "Auto", // the lane consisting of a background Shape and a Placeholder representing the subgraph
      $(
        go.Shape,
        "Rectangle", // this is the resized object
        { name: "SHAPE", fill: "#F1F1F1", stroke: null, strokeWidth: 4 }, // strokeWidth controls space between lanes
        new go.Binding("fill", "isHighlighted", (h) =>
          h ? "#D6D6D6" : colorMap.columnColor
        ).ofObject(),
        new go.Binding("desiredSize", "size", go.Size.parse).makeTwoWay(
          go.Size.stringify
        )
      ),
      $(go.Placeholder, { padding: 12, alignment: go.Spot.TopLeft }),
      $(
        go.TextBlock, // this TextBlock is only seen when the swimlane is collapsed
        {
          name: "LABEL",
          font: "15px Lato, sans-serif",
          editable: true,
          angle: 90,
          alignment: go.Spot.TopLeft,
          margin: new go.Margin(4, 0, 0, 2),
        },
        new go.Binding("visible", "isSubGraphExpanded", (e) => !e).ofObject(),
        new go.Binding("text").makeTwoWay()
      )
    ) // end Auto Panel
  ); // end Group

  /**
   * To hide the water mark
   * Remove this code when purchased
   */
  myDiagram.add(
    $(
      go.Part,
      "Table",
      { position: new go.Point(1, 200), selectable: false },
      $(go.TextBlock, "Text to hide the water mark", {
        row: 11,
        font: "700 14px Droid Serif, sans-serif",
      }),
      $(
        go.Panel,
        "Auto",
        $(go.Shape, "Rectangle", {
          strokeWidth: 0,
          stroke: null,
          fill: "white",
        })
      )
    )
  );

  // Legend Data
  // myDiagram.add(
  //   $(
  //     go.Part,
  //     "Table",
  //     { position: new go.Point(10, 10), selectable: false },
  //     $(go.TextBlock, "Key", {
  //       row: 0,
  //       font: "700 14px Droid Serif, sans-serif",
  //     }), // end row 0
  //     ...statusColor.map((item) => colorMapper(item)),
  //     $(
  //       go.Panel,
  //       "Horizontal",
  //       {
  //         row: statusColor.length + 1,
  //         click: (e, node) => {
  //           e.diagram.startTransaction("add node");
  //           let sel: any = e.diagram.selection.first();
  //           if (!sel) sel = e.diagram.findTopLevelGroups().first();
  //           if (!(sel instanceof go.Group)) sel = sel.containingGroup;
  //           if (!sel) return;
  //           const newdata = {
  //             group: sel.key,
  //             loc: "0 9999",
  //             text: "New item " + sel.memberParts.count,
  //             color: 0,
  //           };
  //           e.diagram.model.addNodeData(newdata);
  //           e.diagram.commitTransaction("add node");
  //           const newnode = myDiagram.findNodeForData(newdata);
  //           e.diagram.select(newnode);
  //           e.diagram.commandHandler.editTextBlock();
  //           e.diagram.commandHandler.scrollToPart(newnode as go.Node);
  //         },
  //         background: "white",
  //         margin: new go.Margin(10, 4, 4, 4),
  //       },
  //       $(
  //         go.Panel,
  //         "Auto",
  //         $(go.Shape, "Rectangle", {
  //           strokeWidth: 0,
  //           stroke: null,
  //           fill: colorMap.addNewItem,
  //         }),
  //         $(go.Shape, "PlusLine", {
  //           margin: 6,
  //           strokeWidth: 2,
  //           width: 12,
  //           height: 12,
  //           stroke: "white",
  //           background: colorMap.addNewItem,
  //         })
  //       ),
  //       $(go.TextBlock, "New item", {
  //         font: "10px Lato, sans-serif",
  //         margin: 6,
  //       })
  //     )
  //   )
  // );

  function load(data: KanbanDataModel) {
    myDiagram.model = go.Model.fromJson(data);
  }

  function save() {
    const modelNode = document.getElementById(id) as any;
    if (modelNode) modelNode.value = myDiagram.model.toJson();
    myDiagram.isModified = false;
    return modelNode.value;
  }

  return { myDiagram, save, load };
}

/**
 * Meeting insight hook to load Kanban board data
 * @returns
 * | myDiagram - it will have all the changes related to diagram
 * | save - to get the current board data in json
 * | load - to load the data
 */
const useMeetingInsight = (id: string = "myDiagramDiv") => {
  
  const [meetingInsight, setMeetingInsight] = useState<{
    myDiagram: go.Diagram;
    save: () => any;
    load: (data: KanbanDataModel) => void;
  }>();

  useEffect(() => {
    const kanbanBoard = initKanbanBoard(id);
    setMeetingInsight(kanbanBoard);
  }, []);

  return meetingInsight;
};

export default useMeetingInsight;
