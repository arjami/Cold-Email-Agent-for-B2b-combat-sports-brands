const path = require("path");
const fs = require("fs");
const app = require("./app");

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  fs.writeFileSync(
    path.join(__dirname, "server.log"),
    `Server running on http://localhost:${PORT}\n`,
    { flag: "a" }
  );
  // eslint-disable-next-line no-console
  console.log(`Server running on http://localhost:${PORT}`);
});
