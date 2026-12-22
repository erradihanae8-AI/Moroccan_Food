
// ======================================
// SMART RECIPE FINDER
// ======================================


// 1. SELECT HTML ELEMENTS

const ingredientsInput = document.getElementById("ingredientsInput");
const recommendBtn = document.getElementById("recommendBtn");
const recommendationsResult = document.getElementById("recommendationsResult");


// 2. NORMALIZE INGREDIENTS

function normalizeIngredient(ingredient) {
    return ingredient
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .trim();
}


// 3. CREATE A RECIPE RESULT CARD

function createRecommendationCard(recipe, matchedIngredients, missingIngredients, score) {

    const card = document.createElement("article");
    card.className = "recommendation-card";

    // Recipe image
    const image = document.createElement("img");
    image.src = recipe.image;
    image.alt = recipe.title;
    image.className = "recommendation-image";
    image.loading = "lazy";

    // Recipe information
    const info = document.createElement("div");
    info.className = "recommendation-info";

    const title = document.createElement("h4");
    title.textContent = recipe.title;

    const time = document.createElement("p");
    time.textContent = `⏱ ${recipe.time} minutes`;

    const scoreText = document.createElement("p");
    scoreText.className = "recommendation-score";
    scoreText.textContent = `Correspondance : ${score}%`;

    // Matched ingredients
    const matchedText = document.createElement("p");
    matchedText.textContent =
        "Ingrédients disponibles : " + matchedIngredients.join(", ");

    matchedText.className = "matched-ingredients";

    info.append(title, time, scoreText, matchedText);

    // Missing ingredients
    if (missingIngredients.length > 0) {

        const missingText = document.createElement("p");

        missingText.textContent =
            "Ingrédients manquants : " + missingIngredients.join(", ");

        missingText.className = "missing-ingredients";

        info.appendChild(missingText);
    }

    card.append(image, info);

    return card;
}


// 4. FIND AND COMPARE RECIPES

function findRecommendedRecipes() {

    // Get user ingredients
    const userIngredients = ingredientsInput.value
        .split(/[,;]/)
        .map(normalizeIngredient)
        .filter(ingredient => ingredient !== "");

    // Check empty input
    recommendationsResult.replaceChildren();

    if (userIngredients.length === 0) {

        const message = document.createElement("p");
        message.textContent = "Veuillez saisir au moins un ingrédient.";

        recommendationsResult.appendChild(message);
        return;
    }

    // Remove duplicate ingredients
    const uniqueIngredients = [...new Set(userIngredients)];

    // Compare user ingredients with every recipe
    const analyzedRecipes = allRecipes
        .filter(recipe =>
            Array.isArray(recipe.ingredients) &&
            recipe.ingredients.length > 0
        )
        .map(recipe => {

            const recipeIngredients = recipe.ingredients.map(
                normalizeIngredient
            );

            // Find matching ingredients
            const matchedIngredients = recipe.ingredients.filter(
                ingredient =>
                    uniqueIngredients.includes(normalizeIngredient(ingredient))
            );

            // Find missing ingredients
            const missingIngredients = recipe.ingredients.filter(
                ingredient =>
                    !uniqueIngredients.includes(normalizeIngredient(ingredient))
            );

            // Calculate matching percentage
            const score = Math.round(
                (matchedIngredients.length / recipeIngredients.length) * 100
            );

            return {
                recipe,
                matchedIngredients,
                missingIngredients,
                score
            };
        })
        .filter(result => result.matchedIngredients.length > 0)
        .sort((a, b) => b.score - a.score);


    // 5. SEPARATE COMPLETE AND PARTIAL MATCHES

    const completeMatches = analyzedRecipes.filter(
        result => result.missingIngredients.length === 0
    );

    const partialMatches = analyzedRecipes.filter(
        result => result.missingIngredients.length > 0
    );


    // 6. DISPLAY COMPLETE MATCHES

    const completeSection = document.createElement("section");
    completeSection.className = "recommendation-group";

    const completeTitle = document.createElement("h3");
    completeTitle.textContent =
        ` Recettes disponibles (${completeMatches.length})`;

    completeSection.appendChild(completeTitle);

    if (completeMatches.length === 0) {

        const message = document.createElement("p");
        message.textContent =
            "Aucune recette complète avec ces ingrédients.";

        completeSection.appendChild(message);

    } else {

        completeMatches.forEach(result => {

            const card = createRecommendationCard(
                result.recipe,
                result.matchedIngredients,
                result.missingIngredients,
                result.score
            );

            completeSection.appendChild(card);
        });
    }


    // 7. DISPLAY PARTIAL MATCHES

    const partialSection = document.createElement("section");
    partialSection.className = "recommendation-group";

    const partialTitle = document.createElement("h3");
    partialTitle.textContent =
        ` Recettes presque disponibles (${partialMatches.length})`;

    partialSection.appendChild(partialTitle);

    if (partialMatches.length === 0) {

        const message = document.createElement("p");
        message.textContent =
            "Aucune autre recette partiellement correspondante.";

        partialSection.appendChild(message);

    } else {

        partialMatches.forEach(result => {

            const card = createRecommendationCard(
                result.recipe,
                result.matchedIngredients,
                result.missingIngredients,
                result.score
            );

            partialSection.appendChild(card);
        });
    }


    // 8. DISPLAY RESULTS

    recommendationsResult.append(
        completeSection,
        partialSection
    );
}


// 9. EVENT LISTENERS

recommendBtn.addEventListener("click", findRecommendedRecipes);

ingredientsInput.addEventListener("keydown", event => {

    if (event.key === "Enter") {
        findRecommendedRecipes();
    }

});
