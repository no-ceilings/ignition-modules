const path = require("path");
const fs = require("fs");
const AfterBuildPlugin = require("@fiverr/afterbuild-webpack-plugin");

const LibName = "noceilings-perspective-scripts";

function copyToResources() {
    const generatedResourcesDir = path.resolve(
        __dirname,
        "../..",
        "build/generated-resources/mounted/"
    );
    const source = path.resolve(__dirname, "dist/", `${LibName}.js`);
    const destination = path.resolve(generatedResourcesDir, `${LibName}.js`);

    fs.mkdirSync(generatedResourcesDir, { recursive: true });

    fs.copyFileSync(source, destination);

    console.log(`Copied ${source} to ${destination}`);
}

module.exports = {
    entry: path.join(__dirname, "./typescript/client.ts"),
    output: {
        path: path.join(__dirname, "dist"),
        filename: `${LibName}.js`,
        libraryTarget: "umd",
        umdNamedDefine: true
    },
    devtool: "source-map",
    resolve: {
        extensions: [".js", ".ts", ".d.ts"],
        modules: [
            path.resolve(__dirname, "../../node_modules")
        ]
    },
    module: {
        rules: [
            {
                test: /\.tsx?$/,
                use: {
                    loader: "ts-loader",
                    options: {
                        transpileOnly: false
                    }
                },
                exclude: /node_modules/
            }
        ]
    },
    plugins: [
        new AfterBuildPlugin(function(stats) {
            copyToResources();
        })
    ],
    externals: {
        "@inductiveautomation/perspective-client": "PerspectiveClient"
    }
};
