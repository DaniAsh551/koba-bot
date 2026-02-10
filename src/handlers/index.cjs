const fs = require("fs");
const path = require("path");

let x;

fs.readdirSync(__dirname)
  .filter((x) => x !== "index.cjs" && x !== "index.js")
  .forEach(function (file) {
    let absolutePath = path.join(__dirname, file);
    let modExport;

    if (fs.statSync(absolutePath).isDirectory()) {
      let messagePath = path.join(absolutePath, "memberPoints.cjs");
      modExport = require(path.join(messagePath));

    } else {

      if (x == "message") return;

      modExport = require(path.join(absolutePath));
    if(modExport.KEY)
      module.exports[modExport.KEY] = modExport;
    }

    
  });
