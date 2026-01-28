// TODO: This is example file

import { useEffect, useRef } from "react";
import go from "gojs";

const height = 100; // to hide the watermark

const MindMapDiagram = (props: any) => {
  const diagramDiv = useRef<any>(null);
  const diagramRef = useRef<any>(null);

  useEffect((): any => {
    try {
      const initDiagram = () => {
        const $ = go.GraphObject.make;

        const diagram = $(go.Diagram, diagramDiv.current, {
          "commandHandler.copiesTree": true,
          "commandHandler.copiesParentKey": true,
          "commandHandler.deletesTree": true,
          "draggingTool.dragsTree": true,
          "undoManager.isEnabled": true,
        });

        diagram.addDiagramListener("Modified", (e) => {
          var button = document.getElementById(
            "SaveButton"
          )! as HTMLButtonElement;
          if (button) button.disabled = !diagram.isModified;
          var idx = document.title.indexOf("*");
          if (diagram.isModified) {
            if (idx < 0) document.title += "*";
          } else {
            if (idx >= 0) document.title = document.title.slice(0, idx);
          }
        });

        /**
         * To hide the water mark
         * Remove this code when purchased
         */
        const hideWaterMark = () => {
          const staticNote = $(
            go.Node,
            {
              selectable: false,
              pickable: false,
              position: new go.Point(10, 10),
              zOrder: 1000,
            },
            $(
              go.Panel,
              "Table",
              { height: 70, width: 200 }, // Adjust the height or width as needed
              $(go.TextBlock, "", {
                row: 0,
                margin: 4,
              })
            )
          );
          diagram.add(staticNote);
          diagram.addDiagramListener("ViewportBoundsChanged", () => {
            const viewPosition = diagram.viewportBounds.position;
            const scale = diagram.scale;
            const offset = new go.Point(0, 0);
            const notePosition = viewPosition
              .copy()
              .add(offset.scale(1 / scale, 1));
            staticNote.position = notePosition;
          });
        };

        // hideWaterMark();

        diagram.nodeTemplate = $(
          go.Node,
          "Vertical",
          { selectionObjectName: "TEXT" },
          $(
            go.TextBlock,
            {
              name: "TEXT",
              minSize: new go.Size(30, 15),
              editable: true,
            },
            new go.Binding("text", "text").makeTwoWay(),
            new go.Binding("scale", "scale").makeTwoWay(),
            new go.Binding("font", "font").makeTwoWay()
          ),
          $(
            go.Shape,
            "LineH",
            {
              stretch: go.GraphObject.Horizontal,
              strokeWidth: 3,
              height: 3,
              portId: "",
              fromSpot: go.Spot.LeftRightSides,
              toSpot: go.Spot.LeftRightSides,
            },
            new go.Binding("stroke", "brush"),
            new go.Binding("fromSpot", "dir", (d) => spotConverter(d, true)),
            new go.Binding("toSpot", "dir", (d) => spotConverter(d, false))
          ),
          new go.Binding("location", "loc", go.Point.parse).makeTwoWay(
            go.Point.stringify
          ),
          new go.Binding("locationSpot", "dir", (d) => spotConverter(d, false))
        );

        diagram.nodeTemplate.selectionAdornmentTemplate = $(
          go.Adornment,
          "Spot",
          $(
            go.Panel,
            "Auto",
            $(go.Shape, { fill: null, stroke: "dodgerblue", strokeWidth: 3 }),
            $(go.Placeholder, { margin: new go.Margin(4, 4, 0, 4) })
          ),
          $(
            "Button",
            {
              alignment: go.Spot.Right,
              alignmentFocus: go.Spot.Left,
              click: addNodeAndLink,
            },
            $(go.TextBlock, "+", { font: "bold 8pt sans-serif" })
          )
        );

        diagram.nodeTemplate.contextMenu = $(
          "ContextMenu",
          $("ContextMenuButton", $(go.TextBlock, "Bigger"), {
            click: (e, obj) => changeTextSize(obj, 1.1),
          }),
          $("ContextMenuButton", $(go.TextBlock, "Smaller"), {
            click: (e, obj) => changeTextSize(obj, 1 / 1.1),
          }),
          $("ContextMenuButton", $(go.TextBlock, "Bold/Normal"), {
            click: (e, obj) => toggleTextWeight(obj),
          }),
          $("ContextMenuButton", $(go.TextBlock, "Copy"), {
            click: (e, obj) => e.diagram.commandHandler.copySelection(),
          }),
          $("ContextMenuButton", $(go.TextBlock, "Delete"), {
            click: (e, obj) => e.diagram.commandHandler.deleteSelection(),
          }),
          $("ContextMenuButton", $(go.TextBlock, "Undo"), {
            click: (e, obj) => e.diagram.commandHandler.undo(),
          }),
          $("ContextMenuButton", $(go.TextBlock, "Redo"), {
            click: (e, obj) => e.diagram.commandHandler.redo(),
          }),
          $("ContextMenuButton", $(go.TextBlock, "Layout"), {
            click: (e, obj) => {
              var adorn: any = obj.part;
              adorn.diagram.startTransaction("Subtree Layout");
              layoutTree(adorn.adornedPart);
              adorn.diagram.commitTransaction("Subtree Layout");
            },
          })
        );

        diagram.linkTemplate = $(
          go.Link,
          {
            curve: go.Link.Bezier,
            fromShortLength: -2,
            toShortLength: -2,
            selectable: false,
          },
          $(
            go.Shape,
            { strokeWidth: 3 },
            new go.Binding("stroke", "toNode", (n) => {
              if (n.data.brush) return n.data.brush;
              return "black";
            }).ofObject()
          )
        );

        diagram.contextMenu = $(
          "ContextMenu",
          $(
            "ContextMenuButton",
            $(go.TextBlock, "Paste"),
            {
              click: (e, obj) =>
                e.diagram.commandHandler.pasteSelection(
                  e.diagram.toolManager.contextMenuTool.mouseDownPoint
                ),
            },
            new go.Binding(
              "visible",
              "",
              (o) =>
                o.diagram &&
                o.diagram.commandHandler.canPasteSelection(
                  o.diagram.toolManager.contextMenuTool.mouseDownPoint
                )
            ).ofObject()
          ),
          $(
            "ContextMenuButton",
            $(go.TextBlock, "Undo"),
            { click: (e, obj) => e.diagram.commandHandler.undo() },
            new go.Binding(
              "visible",
              "",
              (o) => o.diagram && o.diagram.commandHandler.canUndo()
            ).ofObject()
          ),
          $(
            "ContextMenuButton",
            $(go.TextBlock, "Redo"),
            { click: (e, obj) => e.diagram.commandHandler.redo() },
            new go.Binding(
              "visible",
              "",
              (o) => o.diagram && o.diagram.commandHandler.canRedo()
            ).ofObject()
          ),
          $("ContextMenuButton", $(go.TextBlock, "Save"), {
            click: (e: any, obj: any) => save(),
          }),
          $("ContextMenuButton", $(go.TextBlock, "Load"), {
            click: (e: any, obj: any) => load(),
          })
        );

        const model = $(go.TreeModel);
        const parse = props?.mindmapData && JSON.parse(props?.mindmapData);

        model.nodeDataArray = parse?.nodeDataArray || [];

        diagram.model = model;

        // Automatically load the diagram data when the diagram is initialized
        diagram.addDiagramListener("SelectionMoved", (e) => {
          var rootX: any = diagram.findNodeForKey(0)?.location.x;
          diagram.selection.each((node) => {
            if (node.data.parent !== 0) return; // Only consider nodes connected to the root
            var nodeX = node.location.x;
            if (rootX < nodeX && node.data.dir !== "right") {
              updateNodeDirection(node, "right");
            } else if (rootX > nodeX && node.data.dir !== "left") {
              updateNodeDirection(node, "left");
            }
            layoutTree(node);
          });
        });
        layoutAll(diagram);

        return diagram;
      };

      const spotConverter = (dir: any, from: any) => {
        if (dir === "left") {
          return from ? go.Spot.Left : go.Spot.Right;
        } else {
          return from ? go.Spot.Right : go.Spot.Left;
        }
      };

      const changeTextSize = (obj: any, factor: any) => {
        const adorn = obj.part;
        adorn.diagram.startTransaction("Change Text Size");
        const node = adorn.adornedPart;
        const tb = node.findObject("TEXT");
        tb.scale *= factor;
        adorn.diagram.commitTransaction("Change Text Size");
      };

      const toggleTextWeight = (obj: any) => {
        const adorn = obj.part;
        adorn.diagram.startTransaction("Change Text Weight");
        const node = adorn.adornedPart;
        const tb = node.findObject("TEXT");
        const idx = tb.font.indexOf("bold");
        if (idx < 0) {
          tb.font = "bold " + tb.font;
        } else {
          tb.font = tb.font.slice(idx + 5);
        }
        adorn.diagram.commitTransaction("Change Text Weight");
      };

      const updateNodeDirection = (node: any, dir: any) => {
        diagramRef.current.model.setDataProperty(node.data, "dir", dir);
        const chl = node.findTreeChildrenNodes();
        while (chl.next()) {
          updateNodeDirection(chl.value, dir);
        }
      };

      const addNodeAndLink = (e: any, obj: any) => {
        const adorn = obj.part;
        diagramRef.current.startTransaction("Add Node");
        const oldnode = adorn.adornedPart;
        const olddata = oldnode.data;
        const newdata = {
          text: "idea",
          brush: olddata.brush,
          dir: olddata.dir,
          parent: olddata.key,
        };
        diagramRef.current.model.addNodeData(newdata);
        layoutTree(oldnode);
        diagramRef.current.commitTransaction("Add Node");

        const newnode = diagramRef.current.findNodeForData(newdata);
        if (newnode !== null)
          diagramRef.current.scrollToRect(newnode.actualBounds);
      };

      const layoutTree = (node: any) => {
        if (node.data.key === 0) {
          layoutAll(node);
        } else {
          const parts = node.findTreeParts();
          layoutAngle(parts, node.data.dir === "left" ? 180 : 0);
        }
      };

      const layoutAngle = (parts: any, angle: any) => {
        const layout = go.GraphObject.make(go.TreeLayout, {
          angle: angle,
          arrangement: go.TreeLayout.ArrangementFixedRoots,
          nodeSpacing: 5,
          layerSpacing: 20,
          setsPortSpot: false,
          setsChildPortSpot: false,
        });
        layout.doLayout(parts);
      };

      const layoutAll = (diagramRef: any) => {
        const root = diagramRef.findNodeForKey(0);
        if (root === null) return;
        diagramRef.startTransaction("Layout");
        const rightward = new go.Set();
        const leftward = new go.Set();
        root.findLinksConnected().each((link: any) => {
          const child = link.toNode;
          if (child.data.dir === "left") {
            leftward.add(root);
            leftward.add(link);
            leftward.addAll(child.findTreeParts());
          } else {
            rightward.add(root);
            rightward.add(link);
            rightward.addAll(child.findTreeParts());
          }
        });
        layoutAngle(rightward, 0);
        layoutAngle(leftward, 180);
        diagramRef.commitTransaction("Layout");
      };

      const save = () => {
        const input = document.getElementById(
          "mySavedModel"
        )! as HTMLInputElement;
        input.value = diagramRef.current.model.toJson();
        diagramRef.current.isModified = false;
      };

      const load = () => {
        const div = document.getElementById(
          "mySavedModel"
        )! as HTMLTextAreaElement;
        // if (div) {
        diagramRef.current.model = go.Model.fromJson(div.value);
        // }
      };

      diagramRef.current = initDiagram();
      return () => (diagramRef.current.div = null); // Clean up diagram div when unmounting
    } catch (error) {
      console.log("error mind map", error);
    }
  }, [props.mindmapData]);

  /**
   * Remove this return and use below commented when gojs is purchased
   * This is helping in hiding the watermark
   */
  return (
    <div className="h-full overflow-hidden">
      <div
        style={{
          width: "100%",
          height: `calc(100% + ${height}px)`,
          overflow: "hide",
        }}
      >
        <div
          ref={diagramDiv}
          style={{ width: "100%", height: "100%", marginTop: `-${height}px` }}
        ></div>
        <textarea id="mySavedModel" style={{ display: "none" }}></textarea>
      </div>
    </div>
  );

  // return (
  //   <div style={{ width: "100%", height: "300px" }}>
  //     <div ref={diagramDiv} style={{ width: "100%", height: "100%" }}></div>
  //     <textarea id="mySavedModel" style={{ display: "none" }}></textarea>
  //   </div>
  // );
};

export default MindMapDiagram;
