function getUserSearchTerm(){
    console.log("Getting search term")
    searched = document.getElementById("searched_product").value
    trimmed_search = searched.trim()
    formatted_search = trimmed_search.replace(/ /g, "+")
    console.log(`Formatted: ${formatted_search}`)
    
    window.location.href = `analysis.html?term=${formatted_search}`
} 

async function displayUserActivities(){
    const getSwiper = document.querySelector('.swiper').swiper;
    const swiper = new Swiper('.swiper', {
        // Optional parameters
        slidesPerView:"auto",
        direction: 'vertical',
        loop: true,

        // If we need pagination
        pagination: {
            el: '.swiper-pagination',
        },

        // Navigation arrows
        navigation: {
            nextEl: '.swiper-button-next', //WHY ARE YOU DOING THIS TO ME
            prevEl: '.swiper-button-prev ' ,
        },
        observer: true,
        observeParents: true,
        // And if we need scrollbar
        scrollbar: {
            el: '.swiper-scrollbar',
        },})

    const search_data = await fetch('/searched_product_data')
    .then((result) => result.json())
    console.log(search_data)
    let count = 1
    let lowCompetition = []
    search_data.forEach((search) =>{
        let found = false
        if (search['competition_score'] < .5 & count <= 5){
            lowCompetition.forEach((lowCompetitionSearch) => {
                if (search['product_name'] == lowCompetitionSearch['product_name']){
                    found = true
                }
                //probably a better way than constantly iterating
                lowCompetition.sort((a,b) => b['competition_score']-a['competition_score'])
            })
            if (found == false){
                lowCompetition.push(search)
                count += 1
            }

        }
    })
    console.log(lowCompetition)
    count = 1
    lowCompetition.forEach((search) => {
        let slide = document.getElementById(`slide${count}`)
        let slideTitle = slide.querySelector('h3')
        let slideDescription = slide.querySelector('p')
        let slideImg = document.getElementById(`slide${count}`).querySelector("img")
        console.log(slideImg)
        slideImg.src = search['best_product_img']
        slideTitle.innerHTML = search['product_name']
        slideDescription.innerHTML = `Competition Score: ${search['competition_score']}`
        count += 1
    })

}

window.onload = function(){
    displayUserActivities()
}