const upstream = require('@expo/metro-config/babel-transformer');

// Import Markdown as a string, so posts are part of the static HTML.
module.exports = {
  ...upstream,
  transform(props) {
    if (!props.filename.endsWith('.md')) return upstream.transform(props);
    return upstream.transform({ ...props, src: `module.exports = ${JSON.stringify(props.src)};` });
  },
};
