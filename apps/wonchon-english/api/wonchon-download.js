export default function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).end();
  }
  const { file } = req.query;
  if (typeof file !== 'string' || !/^(questions|answers)-(all|[1-9]|10)\.pdf$/.test(file)) {
    return res.status(404).end();
  }
  console.log(JSON.stringify({ event: 'wonchon_pdf_download', file }));
  res.setHeader('Location', '/wonchon-english/pdf/' + file);
  return res.status(302).end();
}
