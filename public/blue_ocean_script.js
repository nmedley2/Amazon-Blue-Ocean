function getUserSearchTerm(){
    console.log("Getting search term")
    searched = document.getElementById("searched_product").value
    trimmed_search = searched.trim()
    formatted_search = trimmed_search.replace(/ /g, "+")
    console.log(`Formatted: ${formatted_search}`)
    
    window.location.href = `analysis.html?term=${formatted_search}`
} 

async function displayUserActivities(){
    await fetch('/searched_product_data')
    .then((result) => result.json())
    .then((resultJson) => {
      console.log(`Result JSON`, resultJson);
    })
}

window.onload = function(){
    displayUserActivities()
}