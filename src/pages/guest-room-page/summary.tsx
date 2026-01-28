import React from "react";

export const Summary = (props: any) => {
    return (
        <div className={props.className}>
            <p>{props.summary}</p>
        </div>
    );
};
