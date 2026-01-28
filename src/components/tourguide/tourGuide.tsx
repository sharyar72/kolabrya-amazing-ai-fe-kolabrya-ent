import Shepherd from "shepherd.js";
import { projectName } from "utils/functions";
export const tour = new Shepherd.Tour({
    defaultStepOptions: {
        cancelIcon: {
            enabled: true
        },
        classes: 'class-1 class-2',
        scrollTo: {
            behavior: 'smooth',
            block: 'center'
        }
    },
    steps: [
        {
            title: 'Before you jump in',
            text: [
                `
          <p className="stepOne">
         
          
          We’d like to quickly show you some tools you can use to maximize your ${projectName} experience.

          </p>
          `
            ],
            attachTo: {
                element: '.step-1',
                on: 'top-end'
            },
            classes: "step1",
            buttons: [
                {
                    action: function (this: Shepherd.Step & { next: () => void }) {
                        return (this as any).next();
                    },
                    secondary: true,
                    text: 'Begin'
                },
            ]
        },
        {
            title: 'Drag to adjust the window size',
            text: [
                `<p className="stepOne">
        
         
          You can use this icon to adjust the size of the sections on this page. 

          </p>
          `
            ],
            attachTo: {
                element: '.step-2',
                on: 'left'
            },
            buttons: [
                {
                    action: function (this: Shepherd.Step) {
                        return (this as any).back();
                    },
                    secondary: true,
                    text: 'Back'
                },

                {
                    action: function (this: Shepherd.Step & { next: () => void }) {
                        return (this as any).next();
                    },
                    secondary: true,
                    text: 'Next'
                },
            ]
        },
        {
            title: 'Share link with others',
            text: [
                `
          <p className="stepOne">
          
          
          Share this UI with team members so that they see the visuals and collaborate using the whiteboard.
          </p>
          `
            ],
            attachTo: {
                element: '.step-3',
                on: 'bottom'
            },
            buttons: [
                {
                    action: function (this: Shepherd.Step) {
                        return (this as any).back();
                    },
                    secondary: true,
                    text: 'Back'
                },

                {
                    action: function (this: Shepherd.Step & { next: () => void }) {
                        return (this as any).next();
                    },
                    secondary: true,
                    text: 'Next'
                },
            ]
        },
        {
            title: 'Need clarity on what is being discussed?',
            text: [
                `
          <p className="stepOne">
          

          
          You can ask any questions you have about the meeting within a few minutes of the meeting starting. Questions and answers are seen only by you.
 

          </p>
          `
            ],
            attachTo: {
                element: '.step-4',
                on: 'right'
            },
            buttons: [
                {
                    action: function (this: Shepherd.Step) {
                        return (this as any).back();
                    },
                    secondary: true,
                    text: 'Back'
                },

                {
                    action: function (this: Shepherd.Step & { next: () => void }) {
                        return (this as any).next();
                    },
                    secondary: true,
                    text: 'Next'
                },
            ]
        },
        {
            title: 'Interactive whiteboard',
            text: [
                `
          <p className="stepOne">
          
          
          Share ideas, draw, and collaborate.
          </p>
          `
            ],
            attachTo: {
                element: '.step-5',
                on: 'bottom'
            },
            buttons: [
                {
                    action: function (this: Shepherd.Step) {
                        return (this as any).back();
                    },
                    secondary: true,
                    text: 'Back'
                },

                {
                    action: function (this: Shepherd.Step & { next: () => void }) {
                        return (this as any).next();
                    },
                    secondary: true,
                    text: 'Finish'
                },
            ]
        },
        // {
        //   title: 'Throwback topic shows similar conversations <br>from past meetings',
        //   text: 'View topics and discussions from past meetings.',
        //   attachTo: {
        //     element: '.step-6',
        //     on: 'bottom'
        //   },

        //   buttons: [
        //     {
        //       action: function (this: Shepherd.Step) {
        //         return this.cancel();
        //       },
        //       secondary: true,
        //       text: 'End'
        //     }
        //   ]
        // }
    ],

});
export const secondTours = new Shepherd.Tour({
    defaultStepOptions: {
        cancelIcon: {
            enabled: true
        },
        classes: 'class-1 class-2',
        scrollTo: {
            behavior: 'smooth',
            block: 'center'
        }
    },
    steps: [
        {
            title : "Do you need help in understanding visuals",
            text: [
                `
          <p className="stepOne">
         
         
          Let us walk you through them.
          </p>
          `
            ],
            attachTo: {
                element: '.step-7',
                on: 'bottom'
            },
            buttons: [

                {
                    action: function (this: Shepherd.Step & { next: () => void }) {
                        return (this as any).next();
                    },
                    secondary: true,
                    text: 'Begin'
                },
            ]
        },
        {
            title : "Live Meeting Map",
            text: [
                `
          <p className="stepOne">
          
         
          Live Meeting Map is a grouping of key discussion points. It updates every 3-4 minutes.
          </p>
          `
            ],
            attachTo: {
                element: '.step-8',
                on: 'bottom'
            },
            buttons: [
                {
                    action: function (this: Shepherd.Step) {
                        return (this as any).back();
                    },
                    secondary: true,
                    text: 'Back'
                },

                {
                    action: function (this: Shepherd.Step & { next: () => void }) {
                        return (this as any).next();
                    },
                    secondary: true,
                    text: 'Finish'
                },
            ]
        },
        {
            title : "Live Meeting Insights",
            text: [
                `
          <p className="stepOne">
          
         
          Live Meeting Insights serves as real-time meeting minutes in Kanban format. It updates every 3-4 minutes. Project Meeting mode offers more information and is best suited for project meetings.
          </p>
          `
            ],
            attachTo: {
                element: '.step-9',
                on: 'top'
            },
            buttons: [
                {
                    action: function (this: Shepherd.Step) {
                        return (this as any).back();
                    },
                    secondary: true,
                    text: 'Back'
                },

                {
                    action: function (this: Shepherd.Step & { next: () => void }) {
                        return (this as any).next();
                    },
                    secondary: true,
                    text: 'Next'
                },
            ]
        },

    ],

});
export const thirdTourGuide = new Shepherd.Tour({
    defaultStepOptions: {
        cancelIcon: {
            enabled: true
        },
        classes: 'class-1 class-2',
        scrollTo: {
            behavior: 'smooth',
            block: 'center'
        }
    },
    steps: [
        {
            title: "Start Your Tour ",
            text: [
                `
          <p className="stepOne">
          Start Journey 




          </p>
          `
            ],
            attachTo: {
                element: '.step-start',
                on: 'left'
            },
            buttons: [

                {
                    action: function (this: Shepherd.Step & { next: () => void }) {
                        return (this as any).next();
                    },
                    secondary: true,
                    text: 'Begin'
                },
            ]
        },
       
        {
            title: "Sync Calendar ",
            text: [
                `
          <p className="stepOne">
        
          Automate your meeting process by syncing your calendar. IT permissions maybe required.





          </p>
          `
            ],
            attachTo: {
                element: '.step-10',
                on: 'bottom'
            },
            buttons: [

                {
                    action: function (this: Shepherd.Step & { next: () => void }) {
                        return (this as any).next();
                    },
                    secondary: true,
                    text: 'Next'
                },
            ]
        },
        {
            title: `Manually Invite ${projectName}`,

            text: [
                `
          <p className="stepOne">
         
          Invite ${projectName} to your meeting by copying and pasting the link. They’ll join like any other participant.



          </p>
          `
            ],
            attachTo: {
                element: '.step-11',
                on: 'bottom'
            },
            buttons: [
                // {
                //     action: function (this: Shepherd.Step) {
                //         return (this as any).back();
                //     },
                //     secondary: true,
                //     text: 'Back'
                // },

                {
                    action: function (this: Shepherd.Step & { next: () => void }) {
                        return (this as any).next();
                    },
                    secondary: true,
                    text: 'Finish'
                },
            ]
        },


    ],

});
export const FourTourGuide = new Shepherd.Tour({
    defaultStepOptions: {
        cancelIcon: {
            enabled: true
        },
        classes: 'class-1 class-2',
        scrollTo: {
            behavior: 'smooth',
            block: 'center'
        }
    },
    steps: [
        {
            title: "Start Your Tour",

            text: [
                `
          <p className="stepOne">
          
          Start Journey 


          </p>
          `
            ],
            attachTo: {
                element: '.step-13',
                on: 'bottom'
            },
            buttons: [
                // {
                //     action: function (this: Shepherd.Step) {
                //         return (this as any).back();
                //     },
                //     secondary: true,
                //     text: 'Back'
                // },

                {
                    action: function (this: Shepherd.Step & { next: () => void }) {
                        return (this as any).next();
                    },
                    secondary: true,
                    text: 'Next'
                },
            ]
        },
        {
            title: "Auto-join",
            text: [
                `
          <p className="stepOne">
        
          With Auto-Join enabled, ${projectName} automatically enters your meetings but requires your admission; you can also remove it anytime.
          </p>
          `
            ],
            attachTo: {
                element: '.step-12',
                on: 'left'
            },
            buttons: [

                {
                    action: function (this: Shepherd.Step & { next: () => void }) {
                        return (this as any).next();
                    },
                    secondary: true,
                    text: 'Next'
                },
            ]
        },
        {
            title: "Refresh Your Events",
            text: [
                `
          <p className="stepOne">
        
          Click on refresh icon to instantly update and display your latest scheduled meetings.
          </p>
          `
            ],
            attachTo: {
                element: '.step-15',
                on: 'bottom'
            },
            buttons: [

                {
                    action: function (this: Shepherd.Step & { next: () => void }) {
                        return (this as any).next();
                    },
                    secondary: true,
                    text: 'Next'
                },
            ]
        },
       
        {
            title: `Manually Invite ${projectName}`,

            text: [
                `
          <p className="stepOne">
         
          Invite ${projectName} to your meeting by copying and pasting the link. They’ll join like any other participant.



          </p>
          `
            ],
            attachTo: {
                element: '.step-14',
                on: 'bottom'
            },
            buttons: [
                // {
                //     action: function (this: Shepherd.Step) {
                //         return (this as any).back();
                //     },
                //     secondary: true,
                //     text: 'Back'
                // },

                {
                    action: function (this: Shepherd.Step & { next: () => void }) {
                        return (this as any).next();
                    },
                    secondary: true,
                    text: 'Finish'
                },
            ]
        },



    ],

});
