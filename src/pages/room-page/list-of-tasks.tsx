import { Box } from "@mui/material";
import React, { useState, useEffect } from "react";
import { DragDropContext, Droppable, Draggable } from "react-beautiful-dnd";
import { v4 as uuidv4 } from "uuid";
export const ListOfTasks = (props: any) => {
  const [columns, setColumns] = useState<any>([]);
  // const [data, setData] = useState<any>([]);
  // const [columns, setColumns] = useState<any>({});
  useEffect(() => {
    if (props?.actionItems) {
      // Extract data array and columnsFromBackend object using regular expressions
      try {
        
        const dataRegex: any = /export const data = (\[[\s\S]*?]);/;
        const columnsRegex = /export const columnsFromBackend = {([\s\S]+?)};/;

        const dataArrayMatch: any = props?.actionItems.match(dataRegex);
        const columnsObjectMatch: any = props?.actionItems.match(columnsRegex);

        if (dataArrayMatch && columnsObjectMatch) {
          const dataArrayString = dataArrayMatch[1];
          const columnsObjectString = columnsObjectMatch[1];

          // Convert data array string to actual array
          const data = eval(dataArrayString);

          // Convert columnsFromBackend object string to actual object
          const columnsFromBackend2 = eval(`({${columnsObjectString}})`);
          setColumns(columnsFromBackend2);


        } 
      } catch (error) {
        console.log("actionitem error", error);
      }
    }
  }, [props?.actionItems]);

  const onDragEnd = (result: any, columns: any, setColumns: any) => {
    if (!result.destination) return;
    const { source, destination } = result;
    if (source.droppableId !== destination.droppableId) {
      return;
      // const sourceColumn = columns[source.droppableId];
      // const destColumn = columns[destination.droppableId];
      // const sourceItems = [...sourceColumn.items];
      // const destItems = [...destColumn.items];
      // const [removed] = sourceItems.splice(source.index, 1);
      // destItems.splice(destination.index, 0, removed);
      // setColumns({
      //   ...columns,
      //   [source.droppableId]: {
      //     ...sourceColumn,
      //     items: sourceItems,
      //   },
      //   [destination.droppableId]: {
      //     ...destColumn,
      //     items: destItems,
      //   },
      // });
    } else {
      const column = columns[source.droppableId];
      const copiedItems = [...column.items];
      const [removed] = copiedItems.splice(source.index, 1);
      copiedItems.splice(destination.index, 0, removed);
      setColumns({
        ...columns,
        [source.droppableId]: {
          ...column,
          items: copiedItems,
        },
      });
    }
  };

  return (
    <div className={props.className}>
      {/* <p>{props.actionItems}</p> */}
      <Box
        sx={{
          overflowX: "scroll",
          scrollbarWidth: "1px",
          pb: "20px",
        }}
        className="addScrollBar"
      >
        <DragDropContext
          onDragEnd={(result: any) => onDragEnd(result, columns, setColumns)}
        >
          <Box sx={{ display: "flex" }}>
            <div className="TaskColumnStyles">
              {Object.entries(columns).map(([columnId, column]: any, index) => {
                return (
                  <Droppable key={columnId} droppableId={columnId}>
                    {(provided: any, snapshot: any) => (
                      <div
                        className="TaskList"
                        ref={provided.innerRef}
                        {...provided.droppableProps}
                      >
                        <span className="Title">{column?.title}</span>
                        {column?.items?.map((item: any, index: any) => (
                          <TaskCard key={item} item={item} index={index} />
                        ))}
                        {provided.placeholder}
                      </div>
                    )}
                  </Droppable>
                );
              })}
            </div>
          </Box>
        </DragDropContext>
      </Box>
    </div>
  );
};

const TaskCard = ({ item, index }: any) => {
  return (
    <Draggable key={item?.id} draggableId={item?.id} index={index}>
      {(provided) => (
        <div
          ref={provided.innerRef}
          {...provided.draggableProps}
          {...provided.dragHandleProps}
        >
          <div className="TaskInformation">
            <p>{item.Task}</p>
          </div>
        </div>
      )}
    </Draggable>
  );
};

export const data = [
  {
    id: "1",

    Task: "Product launch significance",
  },

  {
    id: "2",

    Task: "Team dedication and efforts",
  },

  {
    id: "3",

    Task: "NexTech Pro smartwatch",
  },

  {
    id: "4",

    Task: "Adaptive battery technology",
  },

  {
    id: "5",

    Task: "Real-time health monitoring",
  },

  {
    id: "6",

    Task: "Sleek user interface design",
  },

  {
    id: "7",

    Task: "Marketing strategy",
  },

  {
    id: "8",

    Task: "Teaser ads on social media",
  },

  {
    id: "9",

    Task: "Collaborations with key influencers",
  },

  {
    id: "10",

    Task: "Grand media event",
  },

  {
    id: "11",

    Task: "Virtual and on-ground presentations",
  },

  {
    id: "12",

    Task: "Product unveiling",
  },
];

export const columnsFromBackend = {
  ["5451156++454"]: {
    title: "Key discussion topics",

    items: [data[0], data[1], data[2], data[3], data[4]],
  },

  ["15a4sd13254a6sd2"]: {
    title: "Problems and challenges",

    items: [],
  },

  ["asjdjaskjdklq1hs98"]: {
    title: "Proposed action items",

    items: [data[6], data[7], data[8], data[9], data[10]],
  },
  // [uuidv4()]: {
  //   title: "Potential decisions",

  //   items: [data[11], data[12]]
  // }
};
