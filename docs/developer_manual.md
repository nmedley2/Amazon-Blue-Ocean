# Developer Manual

# Installing Dependencies
I utilized npm for all this so make sure you run to start the program:

npm init

the dependencies required to run it are here:

npm install @supabase/ssr @supabase/supabase-js amazon-scraper-api-sdk body-parser dotenv express nodemon usa-state-validator

# Running Server
To run the server make sure you run: 

npm start

# Testing
no tests have been written, but the console.logs() should contain all relevant data about the operations for those specific pages. Like json's, array, and the steps that were involved to get a final conversion for each product

# API's
To write your own tests for the API be sure to use 
for these API supabase was used. MAKE SURE COLUMN NAMES ARE SIMILIAR TO THOSE IN INDEX.js when using GET or POST

    product_name: varchar,
    review_average: float8,
    consumer_interest: int8,
    competition_score: float4,
    best_product: text,
    rating_average: float4,
    price_average: float8,
    best_product_img: varchar


# ENDPOINT FOR OWN SERVER
'/searched_product_data'

# GET
in js:
await fetch('/searched_product_data')

# POST 
in js:
await fetch(`/searched_product_data`, {
    method: 'POST',
    body: JSON.stringify({
    //in insomnia order body text like this:
      productName: product,
      reviewAvg: revAvg,
      ratingAvg: ratAvg,
      priceAvg: priAvg,
      consumerInterest : interest,
      bestProduct: best_product,
      competitionScore:competition_score,
      bestProductImg: img
    }),
    headers: {
      'content-type': 'application/json',
    },
    
  }).then((result) => result.json());

# API ENDPOINT for Amazon API
'/amazonscraper/search'

only returns first page, haven't implemented multiple pages because of the API token cost

# AMAZON API GET
const response = await fetch(`/amazonscraper/search?term=${formatted}`)

formatted = the search term found in window.location.search

# BUGS
competition score may bug out with trailing decimals


