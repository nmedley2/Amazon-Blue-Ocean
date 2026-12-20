async function displaySearch(){
    const params = window.location.search
    console.log(params)
    formatted = params.replace(/\+/g, ' ')
    formatted = formatted.replace('?term=','')
    document.getElementById("term").innerHTML = `Searching for: ${formatted}`
    
    //api data
    const response = await fetch(`/amazonscraper/search?term=${formatted}`)
    
    const data = await response.json()
    let products = data.products
    products.sort((a,b) => b.reviews_count - a.reviews_count)
    
    console.log(products)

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
    tableHeadingReviews.innerHTML = 'Reviews';

    const tableHeadingReviewCount = document.createElement('th');
    tableHeadingReviewCount.innerHTML = 'Review Count';

    tableRow.appendChild(tableHeadingProductName);
    tableRow.appendChild(tableHeadingImage);
    tableRow.appendChild(tableHeadingPrice);
    tableRow.appendChild(tableHeadingReviews);
    tableRow.appendChild(tableHeadingReviewCount);
    
    table.appendChild(tableRow);

    let consumerInterest = 0
    let totalReviews = 0
    let all_reviews = []
    let totalPrice = 0
    products.forEach((product) => {
        //calculations
        let salesString = product['sales_volume']
        console.log(salesString)
        if (salesString != null){
            if (salesString.match(/\d+K?/)){
            salesNum = salesString.match(/\d+K?/)[0]
            newSalesNum = salesNum.replace("K", "")
            newSalesNum += "000"
            console.log(`sales num: ${newSalesNum}, type: ${typeof(newSalesNum)}`)
            consumerInterest += parseInt(newSalesNum)
            }else{
                salesNum = salesString.match(/\d+?/)[0]
                //.match returns an array so you have to access it first
                newSalesNum = salesNum.replace('+',"")
                consumerInterest += parseInt(newSalesNum)
            }
        } 
        all_reviews.push(product['rating'])
        totalReviews += product['reviews_count']
        totalPrice += product['price']
    })

    console.log(`Consumer Interest: ${consumerInterest}`)
    console.log(`Total Reviews: ${totalReviews}`)
    console.log(`Total Price: ${totalPrice}`)
    console.log(`All averaged reviews: ${all_reviews}`)
    const averaged_price = Math.round((totalPrice / products.length) * 100) / 100
    console.log(`Average Price: ${averaged_price}`)

    products.forEach((product) => {
        const productTableRow = document.createElement('tr');
        const productTableName = document.createElement('td');
        const productTableImage = document.createElement('td');
        const productTablePrice = document.createElement('td');
        const productTableReviews = document.createElement('td');
        const productTableReviewCount = document.createElement('td');
        

        if (product['rating'] >= 4.5 & product['reviews_count'] >= 1000 & product["title"] != null){
        productTableName.innerHTML = product['title'];
        productTableImage.innerHTML = `<img src='${product['image']}'>`;
        productTablePrice.innerHTML = product['price'];
        productTableReviews.innerHTML = product['rating']
        productTableReviewCount.innerHTML = product['reviews_count'];

        productTableRow.appendChild(productTableName);
        productTableRow.appendChild(productTableImage);
        productTableRow.appendChild(productTablePrice);
        productTableRow.appendChild(productTableReviews);
         productTableRow.appendChild(productTableReviewCount);

        table.appendChild(productTableRow);
    }})
    const preExistingTable = document.getElementById('productInfo');
      if (!preExistingTable) {
        document.getElementById('loadingImage').style.display="none";
      } 
    document.getElementById('tableContainer').appendChild(table)

}
function loading(){
    document.getElementById("loadingImage").style.display="block"
    displaySearch()
}

function getUserSearchTerm(){
    console.log("Getting search term")
    searched = document.getElementById("searched_product").value
    trimmed_search = searched.trim()
    formatted_search = trimmed_search.replace(/ /g, "+")
    console.log(`Formatted: ${formatted_search}`)
    
    window.location.href = `analysis.html?term=${formatted_search}`
} 

window.onload = function(){
    loading()
}