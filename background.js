const PORT_POPUP_BACKGROUND = "telus-extension-popup-background";
const portsMap = new Map();
const getFuelIXCookie = async function () {
  const cookies = await chrome.cookies.getAll({
    name: "__fuelix-id-token",
    //url: "app.fuelix.ai",
  });
  console.log(JSON.stringify(cookies));
  if (cookies.length > 0) {
    return cookies[0];
  }
  return null;
};
const readMdOrderFileTab = async function (msg) {
  console.log(`Background worker msgReceived [msgName: ${msg.msgName}]`);

  if (msg.msgName === "triggerMdExtraction") {
    console.log("Trato de leer las cookies");
    const fuelCookie = await getFuelIXCookie();
    console.log(`This is the fuelIX cookie [${fuelCookie.value}]`);
    const [tab] = await chrome.tabs.query({ url: "file:///*/data.md" });
    if (tab) {
      console.log(`Tab with data found ${tab.id}`);
      chrome.scripting.executeScript(
        {
          target: { tabId: tab.id },
          function: getPageContent, // Inject this function into the tab
        },
        (injectionResults) => {
          for (const frameResult of injectionResults) {
            const { frameId, result } = frameResult;
            console.log(`Frame ${frameId} result:`, result);
            const port = getPort(PORT_POPUP_BACKGROUND);
            port.postMessage({
              msgName: "mdFileResponse",
              data: result,
            });
          }
        }
      );
    }
  }
  return true;
};

const handleOnConnectEvent = function (port) {
  console.log(`background.js handleOnConnectEvent with port ${port.name}`);
  if (port.name === PORT_POPUP_BACKGROUND) {
    registerPort(PORT_POPUP_BACKGROUND, port);
    port.onMessage.addListener(readMdOrderFileTab);
  }
  return;
};

function registerPort(portName, port) {
  const exists = portsMap.get(portName);
  if (exists) {
    console.log(`Port exists ${portName}`);
  }
  portsMap.set(portName, port);
}
function getPort(portName) {
  const exists = portsMap.get(portName);
  if (!exists) {
    console.log(`getPort, portName ${portName} doesn't exists`);
  } else {
    return exists;
  }
}

function getPageContent() {
  // Access the DOM of the web page here
  return document.body.innerText; // Example: get all text content
  // You could also return specific elements, innerHTML, etc.
}

chrome.runtime.onConnect.addListener(handleOnConnectEvent);
