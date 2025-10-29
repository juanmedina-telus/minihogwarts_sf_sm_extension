const PORT_POPUP_CONTENT = "telus-extension-popup-content";
const PORT_POPUP_BACKGROUND = "telus-extension-popup-background";

const portBackground = chrome.runtime.connect({ name: PORT_POPUP_BACKGROUND });

const searchGoogleText = async function () {
  const currentTabUrl = await getCurrentTab();
  if (currentTabUrl && currentTabUrl.url === "https://www.google.com/") {
    portBackground.postMessage({ msgName: "triggerMdExtraction" });
  } else {
    showError(`Current url is not the expected [${currentTabUrl?.url}]`);
  }
};
const completeTerminationForm = async (params) => {
  const formUrl =
    "https://www.wufoo.com/gallery/templates/forms/termination-checklist/";
};
const showError = (errorMsg) => {
  const errorsBox = document.getElementById("processErrors");
  errorsBox.innerText = errorMsg;
};
const validateCurrentTabUrl = async () => {
  const [tab] = await chrome.tabs.query({
    active: true,
    lastFocusedWindow: true,
  });
  if (tab) {
    console.log(`Current tab url is ${tab.url}`);
    return tab.url;
  } else {
    console.log(`Current tab not found`);
    return null;
  }
};
const runProcessHelper = () => {
  const processInput = document.getElementById("processSelector");

  console.log(`Popup.js we will run the process ${processInput.value}`);
  switch (processInput.value) {
    case "searchGoogleTxt":
      searchGoogleText();
      break;
    default:
      showError(`Error: process with name ${processInput.value} not found`);
  }
};

const input = document.getElementById("runProcess");
input.addEventListener("click", runProcessHelper);

portBackground.onMessage.addListener(async function (msg) {
  console.log(`Popup.js port response arrived ${msg.msgName}`);
  document.getElementById("popupTextArea").innerText = msg.data;
  const contentPort = await connectToContent();
  console.log(`Popup.js connectToContent succedd ${contentPort.name}`);
  contentPort.postMessage({ msgName: "dataExtracted", data: msg.data });
});

async function connectToContent() {
  const currentTab = await getCurrentTab();
  console.log(`Popup.js getCurrentTab ${currentTab.id}`);
  const portContent = await chrome.tabs.connect(currentTab.id);
  //  {
  //   name: PORT_POPUP_CONTENT,
  // }
  return portContent;
}

async function getCurrentTab() {
  let queryOptions = { active: true, lastFocusedWindow: true };
  // `tab` will either be a `tabs.Tab` instance or `undefined`.
  let [tab] = await chrome.tabs.query(queryOptions);
  return tab;
}
console.log("Popup.js loaded");
