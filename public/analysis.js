async function displaySearch(){
    //getting user search term
    const params = window.location.search
    console.log(params)
    formatted = params.replace(/\+/g, ' ')
    formatted = formatted.replace('?term=','')
    document.getElementById("term").innerHTML = `Searching for: ${formatted}`
    
    //fetch api data
    const response = await fetch(`/amazonscraper/search?term=${formatted}`)
    
    const data = await response.json()
    let products = data.products
    products.sort((a,b) => b.reviews_count - a.reviews_count)
    
    console.log(products)

    //Building Tables
    const table = document.createElement('table');
    table.setAttribute('id', 'productInfo');
    const tableRow = document.createElement('tr');

    const tableHeadingProductName = document.createElement('th');
    tableHeadingProductName.innerHTML = 'Product Name';

    const tableHeadingImage = document.createElement('th');
    tableHeadingImage.innerHTML = 'Product Image';

    const tableHeadingPrice = document.createElement('th');
    tableHeadingPrice.innerHTML = 'Price';

    const tableHeadingReviews = document.createElement('th');
    tableHeadingReviews.innerHTML = 'Rating';

    const tableHeadingReviewCount = document.createElement('th');
    tableHeadingReviewCount.innerHTML = 'Review Count';

    const tableHeadingButton = document.createElement('th')
    tableHeadingButton.innerHTML = 'Add Product to Compare'

    tableRow.appendChild(tableHeadingProductName);
    tableRow.appendChild(tableHeadingImage);
    tableRow.appendChild(tableHeadingPrice);
    tableRow.appendChild(tableHeadingReviews);
    tableRow.appendChild(tableHeadingReviewCount);
    tableRow.appendChild(tableHeadingButton)
    
    table.appendChild(tableRow);

    //getting calculation data
    let consumerInterest = 0
    let totalReviews = 0
    let all_reviews = []
    let totalPrice = 0
    let best_product_name = products[0]["title"]
    let best_product_img = products[0]["image"]
    products.forEach((product) => {

        let salesString = product['sales_volume']
        console.log(salesString)
        let num = getSalesVolumeNum(salesString)
        console.log(`num: ${num}, type: ${typeof(num)}`)
        if (num != undefined){
            consumerInterest += num
        }
        all_reviews.push(product['rating'])
        totalReviews += product['reviews_count']
        totalPrice += product['price']
    })

    console.log(`Consumer Interest: ${consumerInterest}`)
    console.log(`Total Reviews: ${totalReviews}`)
    console.log(`Total Price: ${totalPrice}`)
    console.log(`All ratings: ${all_reviews}`)
    
    const average_ratings = getAverageRating(all_reviews)
    const averaged_price = Math.round((totalPrice / products.length) * 100) / 100
    const average_reviews = Math.round((totalReviews / products.length) * 100) / 100

    console.log(`Average Price: ${averaged_price}`)
    console.log(`Average Reviews: ${average_reviews}`)
    console.log(`Average Rating: ${average_ratings}`)
    
    //Getting Competition Score
    let competition = 0
    let salesAverage = Math.round((consumerInterest/products.length) * 100)/100
    products.forEach((product)=>{
        //not done in other foreach because variables weren't initialized
        //could add user price option later

        //FOR HOW WELL PRODUCTS DO AGAINST EACH OTHER
        let salesString = product["sales_volume"]
        let salesNum = getSalesVolumeNum(salesString)
        if (product['rating'] >= average_ratings & product['reviews_count'] >= average_reviews & salesNum >= salesAverage){
            //products doing significantly better than average
            competition += 5
        } 
        else if (product['rating'] >= average_ratings & product['reviews_count'] >= average_reviews){
            competition += 2
        } else if (salesNum >= salesAverage){
            competition += 1
        }
    })
    const competition_score = Math.round((competition / products.length) * 100) / 100
    console.log(`competition: ${competition}, score: ${competition_score}`)

    document.getElementById("competition").innerHTML = `Competition Score: ${competition_score * 100}/100`
    document.getElementById("interest").innerHTML = `Consumer Interest: ${consumerInterest} sales in past month`
    document.getElementById("price").innerHTML = `Average Price: $${averaged_price}`

    //populating top product table
    products.forEach((product) => {
        const productTableRow = document.createElement('tr');
        const productTableName = document.createElement('td');
        productTableName.setAttribute('id', product['asin'])
        const productTableImage = document.createElement('td');
        const productTablePrice = document.createElement('td');
        const productTableReviews = document.createElement('td');
        const productTableReviewCount = document.createElement('td');
        const productTableButton = document.createElement('td')
        

        if (product['rating'] >= 4.5 & product['reviews_count'] >= average_reviews & product["title"] != null & product['price'] != null){
        productTableName.innerHTML = `<a href="${product['url']}">${product['title']}</a>`;
        productTableImage.innerHTML = `<img src='${product['image']}'>`;
        productTablePrice.innerHTML = product['price'];
        productTableReviews.innerHTML = product['rating']
        productTableReviewCount.innerHTML = product['reviews_count'];

        //so users can add a product for comparison
        productTableButton.innerHTML = `<button value='${product['asin']}'>Add</button>`
        productTableButton.setAttribute('id', `${product["asin"]}`)
        let selection = document.getElementById('userSelection')
        selection.value = []
        //have to use a query selector because button is inner html
        //.this gets the current button
        productTableButton.querySelector('button').addEventListener('click', function(){
            console.log(this.value)
            if ((this.value in selection.value) == false){
                selection.value.push(this.value)
                selection.innerHTML += ` ${this.value}`
                console.log(selection.value)
            }
        })

        productTableRow.appendChild(productTableName);
        productTableRow.appendChild(productTableImage);
        productTableRow.appendChild(productTablePrice);
        productTableRow.appendChild(productTableReviews);
        productTableRow.appendChild(productTableReviewCount);
        productTableRow.appendChild(productTableButton);

        table.appendChild(productTableRow);
    }})

    //remove table if it exists
    const preExistingTable = document.getElementById('productInfo');
      if (!preExistingTable) {
        document.getElementById('loadingImage').style.display="none";
      } 
    document.getElementById('tableContainer').appendChild(table)

    //sending data to html for charting to not repeat calculations
    let chartData = document.getElementById('chartData')
    chartData.value = [average_reviews,average_ratings,averaged_price, competition_score]
    //adding to server
    addSearchDataToDatabase(formatted, average_reviews, average_ratings, averaged_price, consumerInterest, best_product_name, competition_score, best_product_img)

}
function getAverageRating(list){
    // shoutout https://calculator.academy/average-rating-calculator-star-rating/
    greatReviews = 0 // x > 4
    groodReviews = 0 
    goodReviews = 0 // 4 > x > 3
    alrightReviews = 0 // 3 > x > 2
    mediocreReviews = 0 // 2 > x > 1
    badReviews = 0 // 1 > x > 0
    
    list.forEach((rating) => {
        if (rating >= 4.5){
            greatReviews += 1
        } else if (rating >= 4 & rating < 4.5){
            groodReviews += 1
        } else if (rating >= 3 & rating < 4){
            goodReviews += 1
        } else if (rating >= 2 & rating < 3){
            alrightReviews += 1
        } else if (rating >= 1 & rating < 2){
            mediocreReviews += 1
        } else{
            badReviews += 1
        }
    })
    //for simplicity it will only use 1, 2, 3, 4, 5
    const average = ((greatReviews * 5)+(groodReviews * 4.5)+(goodReviews * 4)+(alrightReviews * 3)+(mediocreReviews * 2)+(badReviews * 1))/list.length
    return average
}

function getSalesVolumeNum(salesString){
    if (salesString != null){
            if (salesString.match(/\d+K/)){
            salesNum = salesString.match(/\d+K/)[0]
            newSalesNum = salesNum.replace("K", "")
            newSalesNum += "000"
            console.log(`sales num: ${newSalesNum}, type: ${typeof(newSalesNum)}`)
            return parseInt(newSalesNum)
            }else{
                salesNum = salesString.match(/\d+/)[0]
                //.match returns an array so you have to access it first
                newSalesNum = salesNum.replace('+',"")
                console.log(`sales num: ${newSalesNum}, type: ${typeof(newSalesNum)}`)
                return parseInt(newSalesNum)
            }
}
}

async function addSearchDataToDatabase(product, revAvg, ratAvg, priAvg, interest, best_product, competition_score, img) {
    console.log("attempting to add data to database")
    await fetch(`/searched_product_data`, {
    method: 'POST',
    body: JSON.stringify({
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
  

}
function goToComparison(){
    console.log('redirecting to comparison page')
    let values = document.getElementById('userSelection').value
    
    window.location.href = `product_comparison.html?term=${values}`
}

function loading(){
    document.getElementById("loadingImage").style.display="block"
    displaySearch()
}

function getUserSearchTerm(){
    //user search bar for analysis page
    console.log("Getting search term")
    searched = document.getElementById("searched_product").value
    trimmed_search = searched.trim()
    formatted_search = trimmed_search.replace(/ /g, "+")
    console.log(`Formatted: ${formatted_search}`)
    
    window.location.href = `analysis.html?term=${formatted_search}`
} 
window.onload = function(){
    loading()
    //productChart()
}