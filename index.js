
const express = require('express');
const bodyParser = require('body-parser');
const supabaseClient = require('@supabase/supabase-js');
const { isValidStateAbbreviation } = require('usa-state-validator');
const dotenv = require('dotenv');

const app = express();
const port = 3000;
dotenv.config();

app.use(bodyParser.json());
app.use(express.static(__dirname + '/public'));

// Initialize Supabase Client
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_KEY;
const supabase = supabaseClient.createClient(supabaseUrl, supabaseKey);

app.get('/', (req, res) => {
  res.sendFile('public/homepage.html', { root: __dirname });
});

const amazonScraperUrl = process.env.AMAZON_SCRAPER_URL;
const amazonScraperKey = process.env.AMAZON_SCRAPER_API_KEY;

app.get('/amazonscraper/search', async (req, res) => {
    console.log("Attempting to get api info")
    
    //query term takes the search term in frontend javascript when defined with ?term=
    search_term = req.query.term
    const response = await fetch(`${amazonScraperUrl+amazonScraperKey}&query=${search_term}&domain=com&sort_by=best_match&start_page=1`)
    .then((response)=>response.json())
    
    console.log(response)
    res.json(response);
})

app.get('/searched_product_data', async (req, res) => {
  console.log('Attempting to get past searched product info');

  const { data, error } = await supabase.from('searched_product_data').select();

  if (error) {
    console.log(`Error: ${JSON.stringify(error)}`);
    res.statusCode = 500;
    res.json({
      message: 'An error occurred when attempting to retrieve your data',
    });
  } else {
    console.log(`Recieved Data: ${JSON.stringify(data)}`);
    res.json(data);
  }
});

app.post('/searched_product_data', async (req, res) => {
  console.log('Attempting to add search data to database');
  console.log(`Request: ${JSON.stringify(req.body)}`);

    const productName = req.body.productName; //add protections later
    const reviewAvg = req.body.reviewAvg;
    const ratingAvg = req.body.ratingAvg;
    const priceAvg = req.body.priceAvg;
    const consumerInterest = req.body.consumerInterest;
    const bestProduct = req.body.bestProduct;
    const competitionScore = req.body.competitionScore;
    const bestProductImg = req.body.bestProductImg;
  
  const { data, error } = await supabase
    .from('searched_product_data')
    .insert([
      {
        product_name: productName,
        review_average: reviewAvg,
        consumer_interest: consumerInterest,
        competition_score: competitionScore,
        best_product: bestProduct,
        rating_average: ratingAvg,
        price_average: priceAvg,
        best_product_img: bestProductImg
      },
    ])
    .select();

  if (error) {
    console.log(`Error: ${JSON.stringify(error)}`);
    res.statusCode = 500;
    res.json({
      message: 'An error occurred when attempting to save your data',
    });
  } else {
    console.log(`Saved Data: ${JSON.stringify(data)}`);
    res.json(data);
  }
});

/*//Template files
app.get('/customers', async (req, res) => {
  console.log('Attempting to get all Customers');

  const { data, error } = await supabase.from('customers').select();

  if (error) {
    console.log(`Error: ${JSON.stringify(error)}`);
    res.statusCode = 500;
    res.json({
      message: 'An error occurred when attempting to retrieve your data',
    });
  } else {
    console.log(`Recieved Data: ${JSON.stringify(data)}`);
    res.json(data);
  }
});

app.post('/customers', async (req, res) => {
  console.log('Attempting to add Customer');
  console.log(`Request: ${JSON.stringify(req.body)}`);

  const firstName = req.body.firstName;
  const lastName = req.body.lastName;
  const state = req.body.state;

  if (!isValidStateAbbreviation(state)) {
    console.log(`State: ${state} is Invalid`);
    res.statusCode = 400;
    res.json({
      message: `${state} is not a valid 2 Letter Abbreviation for a state`,
    });
    return;
  }

  const { data, error } = await supabase
    .from('customer')
    .insert([
      {
        customer_first_name: firstName,
        customer_last_name: lastName,
        customer_state: state,
      },
    ])
    .select();

  if (error) {
    console.log(`Error: ${JSON.stringify(error)}`);
    res.statusCode = 500;
    res.json({
      message: 'An error occurred when attempting to save your data',
    });
  } else {
    console.log(`Saved Data: ${JSON.stringify(data)}`);
    res.json(data);
  }
}); */

app.listen(port, () => {
  console.log(`App is available on port: ${port}`);
});