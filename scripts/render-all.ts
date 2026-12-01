import {spawnSync} from "node:child_process";
import {mkdirSync} from "node:fs";

const reels = ["pi-3-14", "pi-22-7"];
mkdirSync("out", {recursive: true});

for (const reel of reels) {
  const result = process.platform === "win32"
    ? spawnSync(
        process.env.ComSpec ?? "cmd.exe",
        ["/d", "/s", "/c", `npx remotion render ${reel} out/${reel}.mp4 --codec=h264 --crf=18`],
        {stdio: "inherit", shell: false},
      )
    : spawnSync(
        "npx",
        ["remotion", "render", reel, `out/${reel}.mp4`, "--codec=h264", "--crf=18"],
        {stdio: "inherit", shell: false},
      );
  if (result.status !== 0) process.exit(result.status ?? 1);
}
