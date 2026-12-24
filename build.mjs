import { packager } from '@electron/packager';

const [platform, arch] = process.argv.slice(2);
const paths = await packager({
  dir: '.', out: 'dist', name: 'FindAPair', platform, arch,
  appBundleId: 'org.findapair.desktop', overwrite: true,
  ignore: /^\/(?:docs|tests|dist|node_modules|\.git|build\.mjs|README\.md|package-lock\.json)/,
  prune: false, asar: true
});
console.log(paths.join('\n'));
