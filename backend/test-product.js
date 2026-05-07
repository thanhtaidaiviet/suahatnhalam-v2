const axios = require('axios');
async function run() {
  const res = await axios.post('http://localhost:3001/api/products', {
    name: 'Almond & Walnut Milk',
    description: 'A velvety blend of raw Californian almonds and brain-boosting walnuts...',
    price: 120000,
    categoryId: '69d4e3c738424bac04eea5be',
    sku: 'ALMWAL01',
    stock: 50,
    images: [],
    isActive: true
  }, {
    headers: { Authorization: `Bearer ${process.env.ADMIN_TOKEN}` } // Needs token!
  }).catch(e => e.response.data);
  console.log(res);
}
run();
