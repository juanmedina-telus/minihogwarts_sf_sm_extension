(() => {
  console.log(`Into the main method contentScript.js`);
})();

chrome.runtime.onConnect.addListener((port) => {
  console.log(`contentScript.js handleOnConnectEvent with port ${port.name}`);
  port.onMessage.addListener(handleOnMessageToContentScript);
});

const handleOnMessageToContentScript = async function (msg) {
  console.log(`ContentScript msg listener [msgName: ${msg.msgName}]`);
  if (msg.msgName === "dataExtracted") {
    console.log(`The order data is ${msg.data}`);
    const searchBox = document.getElementsByName("q");
    const searchButton = document.getElementsByName("btnK");
    if (searchBox.length > 0) {
      searchBox[0].value = msg.data;
      if (searchButton.length > 0) searchButton[0].click();
    }
  }
};
