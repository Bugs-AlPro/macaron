'use strict'
// Создаём переменные для кнопок 
const startStepButton = document.querySelector('.steps__btn0');
const nextStepButton = document.querySelector('.steps__btn1');
const previousStepButton = document.querySelector('.steps__btn2');
const reloadButton = document.querySelector('.steps__btn3');

const costForm = document.querySelector('.fieldset-cost');
const priceForm = document.querySelector('.fieldset-price');

const startStepSection = document.querySelector('.steps--start');
const firstStepSection = document.querySelector('.steps--first');
const secondStepSection = document.querySelector('.steps--second');
const thirdStepSection = document.querySelector('.steps--third');

const products = [
  {
    name: 'flour',
    costPerUnit: 0,
    recipeQuantity: 0,
    recipeCost: 0
  },
  {
    name: 'sugar',
    costPerUnit: 0,
    recipeQuantity: 0,
    recipeCost: 0
  },
  {
    name: 'powdered-sugar',
    costPerUnit: 0,
    recipeQuantity: 0,
    recipeCost: 0
  },
  {
    name: 'egg',
    costPerUnit: 0,
    recipeQuantity: 0,
    recipeCost: 0
  },
  {
    name: 'chocolate',
    costPerUnit: 0,
    recipeQuantity: 0,
    recipeCost: 0
  },
  {
    name: 'cream',
    costPerUnit: 0,
    recipeQuantity: 0,
    recipeCost: 0
  },
  // Добавьте другие продукты здесь
];


let sumWeightFillings = 0;
let sumPriceOneGramFillings = 0;

let sumPriceShells = 0;
let sumPriceFillings = 0;

let totalPriceOneFillings = 0;
let totalPriceOneShells = 0;

let totalFinalCost = 0;


function updateProductData() {
  products.forEach(product => {
    const packageCost = Number(document.getElementById(product.name).value);
    const packageQuantity = Number(document.getElementById("amount-of-" + product.name).value);
    const recipeQuantity = Number(document.getElementById(product.name + "-recipe").value);

    // Package and recipe quantities use matching units (grams, except eggs which use pieces).
    product.costPerUnit = packageCost / packageQuantity;
    product.recipeQuantity = recipeQuantity;
    product.recipeCost = recipeQuantity * product.costPerUnit;
  });
}

function validateFields(fieldset) {
  const fields = [...fieldset.querySelectorAll("input[type=number]")].filter(input => !input.disabled);
  fields.forEach(input => {
    input.min = input.classList.contains("line__input--price") ? "0" : "0.01";
    if (input.id === "shells") {
      input.min = "1";
      input.step = "1";
    }
  });
  const invalidField = fields.find(input => !input.checkValidity());
  if (!invalidField) return true;
  invalidField.reportValidity();
  invalidField.focus();
  return false;
}
// Функция для вычисления общей стоимости ингредиентов
function calculateTotalShellsIngredientsCost() {
  // Используем метод reduce() для суммирования стоимости каждого продукта по рецепту
  return products
    .filter(product => ['flour', 'sugar', 'powdered-sugar', 'egg'].includes(product.name)) // Выбираем нужные ингредиенты
    .reduce((total, product) => total + product.recipeCost, 0);
}
// Функция для вычисления общего веса ингредиентов крышечек
function calculateTotalShellsIngredientsWeight() {
  // Используем метод reduce() для суммирования веса ингредиентов крышечек
  const shellsIngredientsWeight = products
    .filter(product => ['flour', 'sugar', 'powdered-sugar'].includes(product.name)) // Выбираем нужные ингредиенты
    .reduce((total, product) => total + product.recipeQuantity, 0); // Суммируем их вес
  return shellsIngredientsWeight + 110; // Добавляем вес яичного белка
}
// Функция для вычисления стоимости одной штуки крышечки
function calculatePricePerShell(totalCost, quantityShells) {
  return totalCost / quantityShells;
}
// Функция для вычисления общей себестоимости крышечек
function calculateShellsCost() {
  const quantityShells = Number(document.getElementById('shells').value);
  sumPriceShells = calculateTotalShellsIngredientsCost();
  totalPriceOneShells = calculatePricePerShell(sumPriceShells, quantityShells);
  totalFinalCost = totalPriceOneShells * 2;
}

// Функция для получения значения из элемента ввода и преобразования его в число
function getValueAndParseFloat(elementId) {
  return parseFloat(document.getElementById(elementId).value);
}

// Функция для вычисления стоимости начинки
function calculateFillingsCost() {
  const quantityFillings = getValueAndParseFloat('fillings');
  const chocolateRecipe = products.find(product => product.name === 'chocolate').recipeCost;
  const creamRecipe = products.find(product => product.name === 'cream').recipeCost;
  sumWeightFillings = calculateTotalFillingsIngredientsWeight();
  sumPriceFillings = chocolateRecipe + creamRecipe;
  sumPriceOneGramFillings = sumPriceFillings / sumWeightFillings;
  totalPriceOneFillings = sumPriceOneGramFillings * quantityFillings;
  totalFinalCost += totalPriceOneFillings;
}

// Функция для вычисления общего веса ингредиентов крышечек
function calculateTotalFillingsIngredientsWeight() {
  // Используем метод reduce() для суммирования веса ингредиентов крышечек
  const fillingsIngredientsWeight = products
    .filter(product => ['chocolate', 'cream'].includes(product.name)) // Выбираем нужные ингредиенты
    .reduce((total, product) => total + product.recipeQuantity, 0); // Суммируем их вес
  return fillingsIngredientsWeight; // Добавляем вес яичного белка
}

// Функция для обновления отображения данных на странице
function updateDisplay(elementId, value) {
  const element = document.getElementById(elementId);
  if (element) {
    element.textContent = value.toFixed(2);
  }
}

// Функция для обновления данных о рецептах на странице
function updateRecipeDisplay(elementId, value) {
  const element = document.getElementById(elementId);
  if (element) {
    element.textContent = value;
  }
}

// Функция для обновления данных о стоимости рецепта на странице
function updateRecipeCostDisplay(elementId, value) {
  const element = document.getElementById(elementId);
  if (element) {
    element.textContent = value.toFixed(2);
  }
}

// Функция для обновления всего отображения итоговой стоимости
function updateTotalCostDisplay() {
  updateDisplay('total-price-one-shells', totalPriceOneShells);
  updateDisplay('total-price-one-shells-2', totalPriceOneShells);
  updateDisplay('total-price-one-shells-3', totalPriceOneShells);
  updateDisplay('total-price-one-fillings', totalPriceOneFillings);
  updateDisplay('total-price-one-fillings-2', totalPriceOneFillings);
  updateDisplay('calculate-total-cost', totalFinalCost);
  updateDisplay('sum-price-shells', sumPriceShells);
  updateDisplay('sum-price-shells-2', sumPriceShells);
  updateDisplay('sum-price-fillings', sumPriceFillings);
  updateDisplay('sum-price-fillings-2', sumPriceFillings);
  updateDisplay('shells-2', parseFloat(document.getElementById('shells').value));
  updateDisplay('fillings-2', parseFloat(document.getElementById('fillings').value));

  updateRecipeDisplay('flour-recipe-2', parseFloat(document.getElementById('flour-recipe').value));
  updateRecipeDisplay('sugar-recipe-2', parseFloat(document.getElementById('sugar-recipe').value));
  updateRecipeDisplay('powdered-sugar-recipe-2', parseFloat(document.getElementById('powdered-sugar-recipe').value));
  updateRecipeDisplay('egg-recipe-2', parseFloat(document.getElementById('egg-recipe').value));
  updateRecipeDisplay('chocolate-recipe-2', parseFloat(document.getElementById('chocolate-recipe').value));
  updateRecipeDisplay('cream-recipe-2', parseFloat(document.getElementById('cream-recipe').value));

  updateDisplay('sum-weight-shells', calculateTotalShellsIngredientsWeight());
  updateDisplay('sum-weight-fillings', calculateTotalFillingsIngredientsWeight());
  updateDisplay('sum-weight-fillings-2', calculateTotalFillingsIngredientsWeight());


  updateRecipeCostDisplay('flour-recipe-cost', products.find(product => product.name === 'flour').recipeCost);
  updateRecipeCostDisplay('sugar-recipe-cost', products.find(product => product.name === 'sugar').recipeCost);
  updateRecipeCostDisplay('powdered-sugar-recipe-cost', products.find(product => product.name === 'powdered-sugar').recipeCost);
  updateRecipeCostDisplay('egg-recipe-cost', products.find(product => product.name === 'egg').recipeCost);
  updateRecipeCostDisplay('chocolate-recipe-cost', products.find(product => product.name === 'chocolate').recipeCost);
  updateRecipeCostDisplay('cream-recipe-cost', products.find(product => product.name === 'cream').recipeCost);

  updateDisplay('sum-price-one-gram-fillings', sumPriceOneGramFillings);
}

// Обработчики событий для кнопок
startStepButton.addEventListener('click', startNextStep);
nextStepButton.addEventListener('click', handleNextStep);
previousStepButton.addEventListener('click', handlePreviousStep);
reloadButton.addEventListener('click', handleReload);

// Функция для обработки нажатия кнопки "Старт"
function startNextStep() {
  enableForm(costForm);
  disableButtons(currencySigns);
  deactivateSection(startStepSection);
  activateSection(firstStepSection);
  goToNextSection(firstStepSection);
  markButtonAsDone(startStepButton);
  disableButton(startStepButton);
  activateButton(nextStepButton);

  togglePreviousSiblingClass(startStepButton, 'steps__body--activ');
  // setTimeout(() => togglePreviousSiblingClass(nextStepButton, 'steps__body--activ'), 100);
  togglePreviousSiblingClass(nextStepButton, 'steps__body--activ');

  setCurrency();

}
// Функция для обработки нажатия кнопки "Шаг первый"
function handleNextStep() {
  if (!validateFields(costForm)) return;
  updateProductData();
  disableForm(costForm);
  enableForm(priceForm);

  deactivateSection(firstStepSection);
  activateSection(secondStepSection);
  goToNextSection(secondStepSection);
  markButtonAsDone(nextStepButton);
  disableButton(nextStepButton);
  activateButton(previousStepButton);

  togglePreviousSiblingClass(nextStepButton, 'steps__body--activ');
  // setTimeout(() => togglePreviousSiblingClass(previousStepButton, 'steps__body--activ'), 100);
  togglePreviousSiblingClass(previousStepButton, 'steps__body--activ');

}

// Функция для обработки нажатия кнопки "Шаг второй"
function handlePreviousStep() {
  if (!validateFields(priceForm)) return;
  updateProductData();
  disableForm(priceForm);

  deactivateSection(secondStepSection);
  activateSection(thirdStepSection);
  goToNextSection(thirdStepSection);
  markButtonAsDone(previousStepButton);
  disableButton(previousStepButton);
  activateButton(reloadButton);

  togglePreviousSiblingClass(previousStepButton, 'steps__body--activ');
  // setTimeout(() => togglePreviousSiblingClass(reloadButton, 'steps__body--activ'), 100);
  togglePreviousSiblingClass(reloadButton, 'steps__body--activ');

  calculateShellsCost();
  calculateFillingsCost();
  updateTotalCostDisplay();
}

// Функция для обработки нажатия кнопки "Шаг третий Сброс"
function handleReload() {
  location.reload();

  // deactivateSection(thirdStepSection);
  // activateSection(startStepSection);

  // markResetButtonAsDone(reloadButton);
  // reloadNameStartButton(startStepButton);
  // reloadNameStapsButton(nextStepButton);
  // reloadNameStapsButton(previousStepButton);
  // disableButton(reloadButton);
  // activateButton(startStepButton);

  // togglePreviousSiblingClass(reloadButton, 'steps__body--activ');
  // // setTimeout(() => togglePreviousSiblingClass(startStepButton, 'steps__body--activ'), 100);
  // togglePreviousSiblingClass(startStepButton, 'steps__body--activ');

  // resetCurrency();
  resetPageToTop();
}

// Вспомогательные функции
function disableForm(form) {
  form.setAttribute("disabled", "disabled");
}

function enableForm(form) {
  form.removeAttribute("disabled");
}

function deactivateSection(section) {
  section.classList.remove('steps--activ');
  section.classList.add('steps--done');
}

function activateSection(section) {
  section.classList.add('steps--activ');
}

function markButtonAsDone(button) {
  button.classList.replace('steps__btn--activ', 'steps__btn--done');
  if (button.value.includes("Далее")) {
    button.setAttribute("value", "Готово");
  } else if (button.value.includes("Next")) {
    button.setAttribute("value", "Done");
  } else if (button.value.includes("Siguiente")) {
    button.setAttribute("value", "Hecho");
  }
}
function markResetButtonAsDone(button) {
  button.classList.replace('steps__btn--activ', 'steps__btn--done');
}

function reloadNameStartButton(button) {
  button.setAttribute("value", "Начать");
}
function reloadNameStapsButton(button) {
  button.setAttribute("value", "Далее");
}

function activateButton(button) {
  button.classList.replace('steps__btn--done', 'steps__btn--activ');
  button.removeAttribute("disabled");
}

function disableButton(button) {
  button.setAttribute("disabled", "disabled");
}

function disableButtons(buttons) {
  for (let item of buttons) {
    item.setAttribute("disabled", "disabled");
  }
}

function goToNextSection(nextSection) {
  nextSection.scrollIntoView({ behavior: 'smooth' });
}

function togglePreviousSiblingClass(element, className) {
  const previousElement = element.previousElementSibling;
  if (previousElement) {
    previousElement.classList.toggle(className);
  }
}

const currencySigns = document.querySelectorAll('.price-settings__btn');
const currencySpans = document.querySelectorAll('.selected-currency');
let selectedCurrency = '$';

for (let item of currencySigns) {
  item.addEventListener('click', () => {
    // Удаляем класс активности у всех кнопок
    currencySigns.forEach(button => {
      button.classList.remove('price-settings__btn--activ');
    });
    // Добавляем класс активности только нажатой кнопке
    item.classList.add('price-settings__btn--activ');
    selectedCurrency = item.textContent; // Присваиваем значение текста кнопки
  });
}

function setCurrency() {
  for (let item of currencySpans) {
    item.textContent = selectedCurrency;
  }
}

function resetCurrency() {
  selectedCurrency = '$';
  for (let item of currencySigns) {
    if (item.textContent === selectedCurrency) {
      item.classList.add('price-settings__btn--activ');
    } else {
      item.classList.remove('price-settings__btn--activ');
    }
  }

}

function resetPageToTop() {
  window.scrollTo(0, 0);
}