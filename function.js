const accessKey = "NB91qIO60e_WNsQy1nCJdfXAXWYP27lYUz8I2Yw_RlU";
const searchForm = document.querySelector("form");
const searchInput = document.querySelector(".search-input");
const imagesContainer = document.querySelector(".images-container");
const loadMoreBtn = document.querySelector(".loadMoreBtn");

let page = 1;
// Function to fetch Images using unsplash API
const fetchImages = async (query, pageNo) => {
  try {
    if (pageNo === 1) {
      imagesContainer.innerHTML = "";
    }

    const url = `https://api.unsplash.com/search/photos/?query=${query}&per_page=28&page=${pageNo}&client_id=${accessKey}`;

    const response = await fetch(url);
    const data = await response.json();
    //console.log(data);

    if (data.results.length > 0) {
      data.results.forEach((photo) => {
        //creating image div
        const imageElement = document.createElement("div");
        imageElement.classList.add("imageDiv");
        imageElement.innerHTML = `<img src="${photo.urls.regular}" alt="${
          photo.alt_description || "Image"
        }" title="${photo.alt_description || "Image"}"/>`;

        //creating overlay
        const overlayElement = document.createElement("div");
        overlayElement.classList.add("overlay");

        //creating overlay text
        const overlayText = document.createElement("h3");
        overlayText.innerText = `${photo.alt_description}`;

        // creating download button
        const downloadBtn = document.createElement("button");
        downloadBtn.classList.add("download-btn");
        downloadBtn.setAttribute("aria-label", "Download image");
        downloadBtn.innerHTML = `
          <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false">
            <path fill="currentColor" d="M5 20h14a1 1 0 0 0 1-1v-3h-2v2H6v-2H4v3a1 1 0 0 0 1 1zm7-3l5-5h-3V4h-4v8H7l5 5z"></path>
          </svg>`;
        downloadBtn.addEventListener("click", async (event) => {
          event.stopPropagation();
          try {
            let url = photo.urls.full || photo.urls.raw || photo.urls.regular;
            if (photo.links?.download_location) {
              const r = await fetch(
                `${photo.links.download_location}&client_id=${accessKey}`
              );
              if (r.ok) {
                const j = await r.json();
                if (j.url) url = j.url;
              }
            }
            const res = await fetch(url);
            if (!res.ok) throw new Error();
            const blob = await res.blob();
            const a = document.createElement("a");
            a.href = URL.createObjectURL(blob);
            const type = res.headers.get("content-type") || "image/jpeg";
            const ext = (type.split("/")[1] || "jpg").split("+")[0];
            a.download = `${(photo.alt_description || "unsplash-image").replace(
              /[^a-z0-9-_]/gi,
              "_"
            )}_${photo.id}.${ext}`;
            document.body.appendChild(a);
            a.click();
            URL.revokeObjectURL(a.href);
            a.remove();
          } catch (_) {
            alert("Failed to download image. Please try again.");
          }
        });

        overlayElement.appendChild(overlayText);
        imageElement.appendChild(overlayElement);
        imageElement.appendChild(downloadBtn);
        imagesContainer.appendChild(imageElement);
      });

      if (data.total_pages === pageNo) {
        loadMoreBtn.style.display = "none";
      } else {
        loadMoreBtn.style.display = "block";
      }
    } else {
      imagesContainer.innerHTML = `<h2>No image found.</h2>`;
      if (loadMoreBtn.style.display === "block") {
        loadMoreBtn.style.display = "none";
      }
    }
  } catch (error) {
    imagesContainer.innerHTML = `<h2>Failed to fetch images. Please try again later.</h2>`;
  }
};
//Adding Event Listener to search Form
searchForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const inputText = searchInput.value.trim();
  if (inputText !== "") {
    page = 1;
    fetchImages(inputText, page);
  } else {
    imagesContainer.innerHTML = `<h2>Please enter a search query.</h2>`;
    if (loadMoreBtn.style.display === "block") {
      loadMoreBtn.style.display = "none";
    }
  }
});

//Adding Event Listener to load more button to fetch more images
loadMoreBtn.addEventListener("click", () => {
  fetchImages(searchInput.value.trim(), ++page);
});
