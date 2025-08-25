// view.js

async function fetchPosts() {
  try {
    const response = await fetch(`http://localhost:3000/getMyPosts?userID=3`);
    const data = await response.json();

    const container = document.querySelector(".post");

    data.forEach((post, index) => {
      const postElement = document.createElement("div");
      postElement.className = "post mb-4 p-3 border rounded shadow-sm";
      postElement.innerHTML = `
        <h3>${post.PostTitle || `Day-${index + 1}`}</h3>
        <p>${post.PostDes || "No content available."}</p>
        <a class="btn btn-primary" href="./ViewMorePage.html?id=${post.ID}">View More</a>
        <button class="delete-btn btn btn-danger" data-id="${post.ID}">Delete</button>
      `;
      container.appendChild(postElement);
    });

    console.log(data);
  } catch (error) {
    console.error("Error fetching posts:", error);
  }
}

// Call the function when the script loads
fetchPosts();
