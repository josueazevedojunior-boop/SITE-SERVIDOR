export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ erro: 'Método não permitido.' });
  }

  const apiKey = process.env.IMGBB_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ erro: 'Chave do ImgBB não configurada no servidor.' });
  }

  try {
    const { image } = req.body || {};
    if (!image) {
      return res.status(400).json({ erro: 'Imagem não enviada.' });
    }

    const base64Puro = String(image).includes(',')
      ? String(image).split(',')[1]
      : String(image);

    const formData = new URLSearchParams();
    formData.append('key', apiKey);
    formData.append('image', base64Puro);

    const resposta = await fetch('https://api.imgbb.com/1/upload', {
      method: 'POST',
      body: formData
    });

    const dados = await resposta.json();
    const urlFinal = dados?.data?.url || dados?.data?.display_url;

    if (!resposta.ok || !dados?.success || !urlFinal) {
      return res.status(502).json({ erro: 'Falha ao enviar imagem para o ImgBB.' });
    }

    return res.status(200).json({ url: urlFinal });
  } catch (err) {
    console.error('Erro na função upload-imgbb:', err);
    return res.status(500).json({ erro: 'Erro interno ao processar a imagem.' });
  }
}
