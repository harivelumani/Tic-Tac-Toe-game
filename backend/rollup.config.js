const resolve = require('@rollup/plugin-node-resolve');
const commonJS = require('@rollup/plugin-commonjs');
const typescript = require('@rollup/plugin-typescript');

module.exports = {
	input: 'src/main.ts',
	treeshake: false,
	output: {
		file: 'data/modules/index.js',
		format: 'cjs',
		exports: 'auto'
	},
	plugins: [
		resolve(),
		commonJS({
			transformMixedEsModules: true
		}),
		typescript()
	]
};
