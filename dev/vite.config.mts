import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";
import svgLoader from "vite-svg-loader";
import simpleHtmlPlugin from "vite-plugin-simple-html";
import jscc from "rollup-plugin-jscc";
import markdown from "./helpers/markdown.mts";
import _eval from "./helpers/eval.mts";
import githubImporter from "./helpers/github-importer.mts";
import bilibiliCard from "../src/lib/bilibili-card/index.ts" with {type: "module"};
import svgo from "postcss-svgo";
import cssnano from "cssnano";
import advanced from "cssnano/presets/advanced";
import getOutputOptions from "./helpers/output.mts";

export default defineConfig({
    root: "dev",
    base: "./",
    plugins: [
        vue({
            include: [/\.vue$/, /\.md$/],
            template: {
                compilerOptions: {
                    isCustomElement: tag => tag.includes('-')
                }
            }
        }),
        svgLoader(),
        simpleHtmlPlugin({
            minify: {
                minifyJs: true,
                sortSpaceSeparatedAttributeValues: true,
                sortAttributes: true,
                tagOmission: false
            }
        }),
        jscc({
            values: {
                _BROWSER: true
            }
        }),
        bilibiliCard(),
        markdown,
        _eval
    ],
    css: {
        preprocessorOptions: {
            scss: {
                importers: [githubImporter]
            }
        },
        postcss: {
            plugins: [
                svgo(),
                cssnano({
                    preset: advanced,
                    options: { discardUnused: { fontFace: false } }
                })
            ]
        },
    },
    dev: {
        sourcemap: true
    },
    build: {
        outDir: "dist",
        sourcemap: true,
        rolldownOptions: {
            checks: {
                pluginTimings: false
            },
            output: getOutputOptions({
                groups: [{
                    name: "vendor",
                    test: /plugin-vue:|\/(?:@vue\/runtime-core|color-scheme-checker|@fluentui\/web-components|vue-router|@unhead\/vue)\//
                }, {
                    name: "bilibili-card",
                    test: /^(?!.*\/node_modules\/).*(?:\/src\/|\/package\.json$)/
                }]
            })
        }
    }
});