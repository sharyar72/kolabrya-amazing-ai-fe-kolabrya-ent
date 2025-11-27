import { Link, navigate } from "@reach/router";
import { useQuery } from "@tanstack/react-query";
import React, { useState } from "react";
import { RoomService } from "../../services/roomservice";
import "@reach/dialog/styles.css";
import { useForm } from "react-hook-form";
// import { Dialog } from "@reach/dialog";

export const DashboardPage = (props: any) => {
  const { isLoading, data, error } = useQuery({
    queryKey: ["rooms"],
    queryFn: RoomService.getAllRooms,
  });
  const [showDialog, setShowDialog] = useState(false);

  const { register, handleSubmit } = useForm();
  const createRoom = (roomName: string) => {
    // RoomService.createRoom(roomName).then((response) => {
    //   if (response.status === 201) {
    //     navigate(`/room/${response.data.id}`);
    //     setShowDialog(false);
    //   }
    // });
  };

  return (
    <div className="bg-slate-300 h-screen">
      <div className="bg-white p-2 items-center h-auto flex">
        <span className="m-3 bg-white border border-slate-100 rounded p-2 items-center flex">
          <p className="font-sans font-bold text-gray-700 inline">Dashboard</p>
        </span>
        <div className="grow"></div>
        <button className=" p-4 rounded-md bg-indigo-500" onClick={() => {}}>
          <button
            onClick={() => {
              setShowDialog((d) => !d);
            }}
            className="text-white"
          >
            New Room +
          </button>
        </button>
      </div>

      <div className="flex flex-row flex-wrap items-start justify-start">
        {data?.data.map((room: any) => (
          <span className="shrink basis-1/3 p-6 w-auto ">
            <div className="p-4 h-full border bg-white rounded drop-shadow">
              <button
                onClick={() => {
                  navigate(`/room/${room.id}`);
                }}
              >
                {room.name}
              </button>
            </div>
          </span>
        ))}
      </div>

      {/* <Dialog
        isOpen={showDialog}
        onDismiss={() => {
          setShowDialog((d) => !d);
        }}
      >
        <form
          className="flex flex-col w-full"
          onSubmit={handleSubmit((data) => {
            createRoom(data.roomName);
          })}
        >
          <input
            {...register("roomName")}
            type="text"
            placeholder="Room Name"
          />
          <input type="submit" />
        </form>
      </Dialog> */}
    </div>
  );
};
