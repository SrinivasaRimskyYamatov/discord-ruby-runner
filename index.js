const http = require("http");

const PORT = process.env.PORT || 3000;

http.createServer((req, res) => {
    res.writeHead(200, {
        "Content-Type": "text/plain"
    });
    res.end("Ruby Runner Bot Online");
}).listen(PORT, () => {
    console.log(`HTTP Server running on ${PORT}`);
});
require("dotenv").config();

const {
    Client,
    GatewayIntentBits
} = require("discord.js");

const fs = require("fs");
const path = require("path");
const { execFile } = require("child_process");

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent
    ]
});

client.once("ready", () => {
    console.log(`Logged in as ${client.user.tag}`);
});

client.on("messageCreate", async message => {

    if (message.author.bot) return;

    if (!message.content.startsWith("!ruby"))
        return;

    const code = message.content
        .replace(/^!ruby/, "")
        .trim();

    if (!code) {
        return message.reply(
            "Rubyコードを入力してください"
        );
    }

    const id =
        Date.now() +
        "_" +
        Math.random().toString(36).slice(2);

    const file =
        path.join(__dirname,
        "temp",
        `${id}.rb`);

    fs.writeFileSync(file, code);

    execFile(
        "ruby",
        [file],
        {
            timeout: 5000
        },
        (err, stdout, stderr) => {

            fs.unlink(file, () => {});

            let result = "";

            if (err)
                result += err.message + "\n";

            if (stderr)
                result += stderr + "\n";

            result += stdout;

            if (!result.trim())
                result = "(no output)";

            if (result.length > 1900)
                result =
                    result.substring(0, 1900);

            message.reply(
                "```txt\n" +
                result +
                "\n```"
            );
        }
    );

});

client.login(process.env.TOKEN);
