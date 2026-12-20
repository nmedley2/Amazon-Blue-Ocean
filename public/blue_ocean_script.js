function getUserSearchTerm(){
    console.log("Getting search term")
    searched = document.getElementById("searched_product").value
    trimmed_search = searched.trim()
    formatted_search = trimmed_search.replace(/ /g, "+")
    console.log(`Formatted: ${formatted_search}`)
    
    window.location.href = `analysis.html?term=${formatted_search}`
} 
