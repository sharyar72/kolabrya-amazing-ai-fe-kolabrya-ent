export const projectName = "Kolabrya"
const ParseMeetingCoachData = (data: string) => {
  if (data) {
    // Extracting the HTML code
    const htmlRegex = /<dl>[\s\S]*?<\/dl>/;
    const htmlMatch = data.match(htmlRegex);
    const htmlString = htmlMatch ? htmlMatch[0] : "";

    // Extracting the array
    // const arrayRegex = /\[\s*['"]?\s*(.*?)\s*['"]?\s*,\s*(\d+)\s*]/g;
    const arrayRegex = /\[\s*['"]?\s*(.*?)\s*['"]?\s*,\s*(\d*\.?\d+)\s*]/g;

    let array = [];
    let match;
    while ((match = arrayRegex.exec(data)) !== null) {
      const name = match[1];
      const number = parseInt(match[2], 10);
      array.push([name, number]);
    }


    return {
      htmlString,
      array: [["Task", "Hours per Day"], ...array],
    };
  }
  return {
    htmlString: "",
    array: [],
  };
};


export const encodeUuid = (uuid: string) => {
  const encoded = btoa(uuid);
  return encoded
};

export const decodeUuid = (encodedUuid: string) => {
  const decoded = atob(encodedUuid);
  return decoded
};
export function formatDate(dateString: string): string {
  const monthIndex = parseInt(dateString.split('-')[1], 10) - 1;
  const monthNames = [
    "Jan", "Feb", "March", "Apr", "May", "June",
    "July", "Aug", "Sep", "Oct", "Nov", "Dec"
  ];
  const monthName = monthNames[monthIndex];
  const day = dateString.split('-')[2];

  return `${dateString.split('-')[0]}-${monthName}-${day}`;
}

export const logout = (
  dispatch?: any,
  clearUserData?: any,
  set_logo?: any,
  persistor?: any,
  navigate?: any,
  routes?: any,
  subscription?: boolean,
  subscriptionType?: number
) => {
  if (dispatch) {
    if (set_logo) {
      dispatch(set_logo(""));
    }
    if (clearUserData) {
      dispatch(clearUserData());
    }
  }

  if (persistor) {
    persistor.purge();
  }

  const keysToPreserve = [
    "persist:chatLimit",
    "persist:jurdistion_law_things",
    "persist:userGotIt"
  ];

  Object.keys(localStorage).forEach((key) => {
    // Skip removing sessionId and any keys in keysToPreserve
    if (!keysToPreserve.includes(key) && key !== "sessionId") {
      localStorage.removeItem(key);
    }
  });

  if (navigate && routes) {
    if (subscription === false && subscriptionType === 3) {
      navigate(routes.magicSignup);
    } else {
      navigate(routes.login);
    }
  } else {
    window.location.href = "/login";
  }
};

export const handleKeyPress = (
  event: React.KeyboardEvent<HTMLElement | HTMLInputElement | HTMLTextAreaElement>,
  runningFunction: () => void
) => {
  if (event.key === 'Enter' && !event.shiftKey) {
    event.preventDefault();
    runningFunction();
  }
};


export const isValidMarkdown = (text: string): boolean => {
  const markdownPattern = /(\*\*|__)(.*?)\1|(\*|_)(.*?)\3|`([^`]+)`|!\[[^\]]*\]\([^\)]+\)|\[([^\]]+)\]\([^\)]+\)|\n# |[0-9]+\.\s|[-+*]\s/;
  return markdownPattern.test(text);
};

export function isHTML(content: string) {
  const trimmedContent = content.trim(); // Trim whitespace
  const htmlPattern = /<\/?[a-z][\s\S]*>/i;
  const isHtml = htmlPattern.test(trimmedContent);

  return isHtml;
}

export function splitContent(content: string) {
  const regex = /(<\/?[a-z][\s\S]*?>[\s\S]*?<\/[a-z]+>)|([\s\S]*?(?=<\/?[a-z]|$))/gi;
  const matches = content.match(regex);
  return matches ? matches.filter(segment => segment.trim() !== '') : [];
}

export const formatDateForInput = (dateStr: string | undefined | null): string => {
  if (!dateStr) return '';
  // Handles MM/DD/YYYY format
  const parts = dateStr.split('/');
  if (parts.length === 3) {
    const [month, day, year] = parts;

    const paddedMonth = month.padStart(2, '0');
    const paddedDay = day.padStart(2, '0');
    return `${year}-${paddedMonth}-${paddedDay}`;
  }

  return dateStr;
};


const parseFinalSummaryAction = (str: string) => {
  try {
    // Create an array to store extracted task details
    // var extractedDetails: any = [];

    // // Regular expression to match the "Tasks coming out of meeting" section
    // var tasksRegex = /<h2>Tasks coming out of meeting<\/h2>(.*?)<\/ul>/s;

    // // Match the "Tasks coming out of meeting" section
    // var tasksMatch = str.match(tasksRegex);

    // // Extract tasks if the match is found
    // if (tasksMatch && tasksMatch[1]) {
    //   // Extract content inside the <ul> tags
    //   var ulContent = tasksMatch[1];

    //   // Regular expression to match list items inside <ul>
    //   var liRegex = /<li>.*?:\s*(.*?)<\/li>/g;

    //   // Match all occurrences of list items
    //   var liMatches = ulContent.matchAll(liRegex);

    //   // Loop through the matches and extract details
    //   for (const match of liMatches) {
    //     var [, details] = match;
    //     extractedDetails.push(details.trim());
    //   }
    // }
    var extractedDetails: any = [];

    // Regular expression to match the "Tasks coming out of meeting" section
    var tasksRegex = /<h2>Tasks coming out of meeting<\/h2>(.*?)<\/ul>/s;

    // Match the "Tasks coming out of meeting" section
    var tasksMatch = str.match(tasksRegex);

    // Extract tasks if the match is found
    if (tasksMatch && tasksMatch[1]) {
      // Extract content inside the <ul> tags
      var ulContent = tasksMatch[1];

      // Regular expression to match list items inside <ul>
      var liRegex = /<li>(?:'([^']*)'|([^']*?))\s*:\s*(.*?)<\/li>/g;

      // Match all occurrences of list items
      var liMatches = ulContent.matchAll(liRegex);

      // Loop through the matches and extract names and details
      for (const match of liMatches) {
        var [, nameWithQuotes, nameWithoutQuotes, details] = match;
        var name = nameWithQuotes || nameWithoutQuotes || ""; // Use an empty string if no name is found
        extractedDetails.push({ name: name.trim(), details: details.trim() });
      }
    }

    // Display the extracted details

    // const yAxis = 145.97499084472656
    const yAxis = 930.44459969411787

    const arr = extractedDetails
    var temp: any = [
      {
        "id": "6pc9vreq86oiPIo4TrO9S",
        "type": "text",
        "x": 120,
        "y": yAxis - (50 * 1),
        "width": 183.0639190673828,
        "height": 35,
        "angle": 0,
        "strokeColor": "#1e1e1e",
        "backgroundColor": "transparent",
        "fillStyle": "hachure",
        "strokeWidth": 1,
        "strokeStyle": "solid",
        "roughness": 1,
        "opacity": 100,
        "groupIds": [],
        "frameId": null,
        "roundness": null,
        "seed": 1584433546,
        "version": 39,
        "versionNonce": 1945316298,
        "isDeleted": false,
        "boundElements": null,
        "updated": 1702486807778,
        "link": null,
        "locked": false,
        "text": "Action Items:",
        "fontSize": 28,
        "fontFamily": 1,
        "textAlign": "left",
        "verticalAlign": "top",
        "baseline": 24,
        "containerId": null,
        "originalText": "Action Items:",
        "lineHeight": 1.25,
        "customElementtitle": true,
      }]

    const canvas: any = document.createElement('canvas');
    const context: any = canvas.getContext('2d');
    context.font = '20px Arial'; // Set the desired font and size
    arr.forEach((item: any, index: any) => {
      const textWidth = context.measureText(`.${item.details}`).width * 2;
      var yAxisvar = yAxis + (25 * index)
      temp.push({
        "id": `HOyZEGEjdC3sYWXfjPctd${index}`,
        "type": "text",
        "x": 120,
        "y": yAxisvar,
        "width": textWidth,
        "height": 25,
        "angle": 0,
        "strokeColor": "#1e1e1e",
        "backgroundColor": "transparent",
        "fillStyle": "hachure",
        "strokeWidth": 1,
        "strokeStyle": "solid",
        "roughness": 1,
        "opacity": 100,
        "groupIds": [],
        "frameId": null,
        "roundness": null,
        "seed": 1506460901,
        "version": 33,
        "versionNonce": 1484962795,
        "isDeleted": false,
        "boundElements": null,
        "updated": 1702486230767,
        "link": null,
        "locked": false,
        "text": `.${item.name}: ${item.details}`,
        "fontSize": 20,
        "fontFamily": 1,
        "textAlign": "left",
        "verticalAlign": "top",
        "baseline": 18,
        "containerId": null,
        "originalText": `.${item.name}: ${item.details}`,
        "lineHeight": 1.25,
        "customElementtitle": true,
      })
    })
    return temp
    // return extractedDetails
  } catch (error) {

  }


}

export { ParseMeetingCoachData, parseFinalSummaryAction };
