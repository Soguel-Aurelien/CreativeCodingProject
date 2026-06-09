function createImageSelector(onImageLoaded) {
  const controls = document.getElementById("sketch-controls");
  const state = { files: [], image: null, objectUrl: null };

  if (!controls) {
    return state;
  }

  const folderInput = createFolderInput();
  const folderButton = createButtonElement("Images folder", () => folderInput.click());
  const imageSelect = createImageSelect();

  folderInput.addEventListener("change", () => {
    state.files = getImageFiles(folderInput);
    fillImageSelectOptions(imageSelect, state.files);
    if (state.files.length === 0) return;
    loadSelectedImage();
  });
  imageSelect.addEventListener("change", loadSelectedImage);
  controls.append(folderButton, imageSelect, folderInput);

  function loadSelectedImage() {
    const file = state.files[Number(imageSelect.value)];

    if (!file) {
      return;
    }

    if (state.objectUrl) {
      URL.revokeObjectURL(state.objectUrl);
    }

    state.objectUrl = URL.createObjectURL(file);
    loadImage(state.objectUrl, (loadedImage) => {
      state.image = loadedImage;
      onImageLoaded(loadedImage);
    });
  }

  return state;
}

function createDualImageSelector(onImagesLoaded) {
  const controls = document.getElementById("sketch-controls");
  const state = { files: [], imageA: null, imageB: null, objectUrlA: null, objectUrlB: null };

  if (!controls) {
    return state;
  }

  const folderInput = createFolderInput();
  const folderButton = createButtonElement("Images folder", () => folderInput.click());
  const selectA = createImageSelect();
  const selectB = createImageSelect();

  folderInput.addEventListener("change", () => {
    state.files = getImageFiles(folderInput);
    fillImageSelect(selectA);
    fillImageSelect(selectB);

    if (state.files.length === 0) {
      return;
    }

    selectA.value = "0";
    selectB.value = String(Math.min(1, state.files.length - 1));
    loadSelectedImages();
  });

  selectA.addEventListener("change", loadSelectedImages);
  selectB.addEventListener("change", loadSelectedImages);

  controls.append(folderButton, createLabel("Image A"), selectA, createLabel("Image B"), selectB, folderInput);

  function fillImageSelect(selectElement) {
    fillImageSelectOptions(selectElement, state.files);
  }

  function loadSelectedImages() {
    loadImageFromSelect(selectA, "A");
    loadImageFromSelect(selectB, "B");
  }

  function loadImageFromSelect(selectElement, slot) {
    const file = state.files[Number(selectElement.value)];

    if (!file) {
      return;
    }

    const urlKey = slot === "A" ? "objectUrlA" : "objectUrlB";
    const imageKey = slot === "A" ? "imageA" : "imageB";

    if (state[urlKey]) {
      URL.revokeObjectURL(state[urlKey]);
    }

    state[urlKey] = URL.createObjectURL(file);
    loadImage(state[urlKey], (loadedImage) => {
      state[imageKey] = loadedImage;
      onImagesLoaded(state.imageA, state.imageB);
    });
  }

  return state;
}

function createFolderInput() {
  const input = document.createElement("input");
  input.type = "file";
  input.accept = "image/*";
  input.multiple = true;
  input.webkitdirectory = true;
  input.hidden = true;
  return input;
}

function createButtonElement(text, onClick) {
  const button = document.createElement("button");
  button.type = "button";
  button.textContent = text;
  button.addEventListener("click", onClick);
  return button;
}

function createImageSelect() {
  const selectElement = document.createElement("select");
  fillImageSelectOptions(selectElement, []);
  return selectElement;
}

function createLabel(text) {
  const label = document.createElement("span");
  label.textContent = text;
  return label;
}

function getImageFiles(input) {
  return Array.from(input.files)
    .filter((file) => file.type.startsWith("image/"))
    .sort((a, b) => a.name.localeCompare(b.name));
}

function fillImageSelectOptions(selectElement, files) {
  selectElement.innerHTML = "";
  selectElement.disabled = files.length === 0;

  if (files.length === 0) {
    selectElement.appendChild(createOption("", "No image"));
    return;
  }

  files.forEach((file, index) => {
    selectElement.appendChild(createOption(String(index), file.name));
  });
}

function createOption(value, text) {
  const option = document.createElement("option");
  option.value = value;
  option.textContent = text;
  return option;
}

function drawImageCover(target, img, x, y, w, h) {
  const scale = max(w / img.width, h / img.height);
  const drawW = img.width * scale;
  const drawH = img.height * scale;
  const drawX = x + (w - drawW) / 2;
  const drawY = y + (h - drawH) / 2;

  target.image(img, drawX, drawY, drawW, drawH);
}
