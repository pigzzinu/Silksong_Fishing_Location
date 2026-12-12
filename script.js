
// 물고기 데이터 및 현재 상태
let fishData = [];
let currentTab = "order";

// 기존 수집 기록 불러오기
let collected = [];

try {
    collected = JSON.parse(
        localStorage.getItem("silksong-collected") || "[]"
    );

    if (!Array.isArray(collected)) {
        collected = [];
    }
} catch {
    collected = [];
}

// HTML 요소 연결
const fishList = document.getElementById("fish-list");
const searchInput = document.getElementById("search");
const hideCompleted = document.getElementById("hide-completed");
const progressText = document.getElementById("progress-text");
const progressFill = document.getElementById("progress-fill");
const tabButtons = document.querySelectorAll(".tabs button");

// 물고기 데이터 불러오기
async function loadFish() {
    try {
        const response = await fetch("data/fish.json");

        if (!response.ok) {
            throw new Error("데이터 불러오기 실패");
        }

        fishData = await response.json();

        renderFish();
        updateProgress();

    } catch (error) {
        console.error(error);
        fishList.textContent =
            "물고기 데이터를 불러오지 못했습니다. fish.json을 확인해주세요.";
    }
}

// 수집 기록 저장
function saveProgress() {
    localStorage.setItem(
        "silksong-collected",
        JSON.stringify(collected)
    );
}

// 획득 여부 변경
function toggleFish(id) {
    if (collected.includes(id)) {
        collected = collected.filter(item => item !== id);
    } else {
        collected.push(id);
    }

    saveProgress();
    updateProgress();
    renderFish();
}

// 전체 수집 진행률
function updateProgress() {
    const total = fishData.length;

    const count = fishData.filter(
        fish => collected.includes(fish.id)
    ).length;

    const percent = total
        ? (count / total * 100).toFixed(1)
        : 0;

    progressText.textContent =
        `${count} / ${total} (${percent}%)`;

    progressFill.style.width = `${percent}%`;
}

// 사진 영역 생성
function createImage(path, title) {
    const container = document.createElement("div");
    container.className = "image-container";

    const placeholder = document.createElement("div");
    placeholder.className = "image-placeholder";
    placeholder.textContent = "사진 준비 중";

    const image = document.createElement("img");
    image.alt = title;
    image.loading = "eager";
    image.hidden = true;

    image.addEventListener("load", () => {
        image.hidden = false;
        placeholder.hidden = true;
    });

    image.addEventListener("error", () => {
        image.hidden = true;
        placeholder.hidden = false;
    });

    image.addEventListener("click", () => {
        openImage(path, title);
    });

    const caption = document.createElement("p");
    caption.className = "image-caption";
    caption.textContent = title;

    container.append(placeholder, image, caption);

    image.src = path;

    return container;
}

// 사진 확대
function openImage(path, title) {
    const modal = document.createElement("dialog");
    modal.className = "image-modal";

    const image = document.createElement("img");
    image.src = path;
    image.alt = title;

    const closeButton = document.createElement("button");
    closeButton.className = "modal-close";
    closeButton.textContent = "닫기 ×";

    closeButton.addEventListener("click", () => {
        modal.close();
    });

    modal.addEventListener("click", event => {
        if (event.target === modal) {
            modal.close();
        }
    });

    modal.addEventListener("close", () => {
        modal.remove();
    });

    modal.append(closeButton, image);
    document.body.appendChild(modal);

    modal.showModal();
}

// 물고기 카드 생성
function getRegions(fish) {
    return fish.regions || [fish.region];
}
function createFishCard(fish) {
    const number = String(fish.id).padStart(2, "0");
    const isCollected = collected.includes(fish.id);

    const card = document.createElement("article");
    card.className = "fish-card";

    if (isCollected) {
        card.classList.add("completed");
    }

    // 카드 상단
    const header = document.createElement("div");
    header.className = "fish-header";

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = isCollected;
    checkbox.setAttribute(
        "aria-label",
        `${fish.name} 획득 여부`
    );

    checkbox.addEventListener("change", () => {
        toggleFish(fish.id);
    });

    const fishNumber = document.createElement("span");
    fishNumber.className = "fish-number";
    fishNumber.textContent = number;

    const name = document.createElement("h3");
    name.className = "fish-name";
    name.textContent = fish.name;

    const region = document.createElement("span");
    region.className = "fish-region";
    region.textContent = fish.regions
    ? `등장 지역 ${fish.regions.length}곳`
    : fish.region;

    header.append(checkbox, fishNumber, name, region);

    // 사진 영역
    const images = document.createElement("div");
    images.className = "fish-images";

    const fishImage = createImage(
        fish.fishImage || `images/fish/${number}.webp`,
        "물고기 사진"
    );

    const locationImage = document.createElement("div");

const regions = getRegions(fish);
const locationViewer = document.createElement("div");

function showLocation(index) {
    const path = fish.locationImages
        ? `images/locations/${fish.locationImages[index]}.webp`
        : fish.locationImage || `images/locations/${number}.webp`;

    const picture = createImage(
        path,
        `낚시 위치 - ${regions[index]}`
    );

    locationViewer.replaceChildren(picture);
}

// 여러 지역에서 등장하는 물고기
if (regions.length > 1) {
    const regionButtons = document.createElement("div");
    regionButtons.className = "region-buttons";

    regions.forEach((regionName, index) => {
        const button = document.createElement("button");
        button.className = "region-button";
        button.textContent = regionName;

        if (index === 0) {
            button.classList.add("active");
        }

        button.addEventListener("click", () => {
            regionButtons.querySelectorAll("button")
                .forEach(btn => btn.classList.remove("active"));

            button.classList.add("active");
            showLocation(index);
        });

        regionButtons.appendChild(button);
    });

    locationImage.appendChild(regionButtons);
}

locationImage.appendChild(locationViewer);
showLocation(0);

    fishImage.classList.add("fish-picture");
    locationImage.classList.add("location-picture");

    images.append(fishImage, locationImage);

    card.appendChild(header);

// 특수 미끼 정보 표시
if (fish.bait) {
    const bait = document.createElement("div");
    bait.className = "fish-bait";

    if (fish.bait === "용암 미끼") {
        bait.classList.add("lava-bait");
        bait.textContent = "🔥 필요 미끼 : " + fish.bait;
    } else if (fish.bait === "생명혈 미끼") {
        bait.classList.add("lifeblood-bait");
        bait.textContent = "💧 필요 미끼 : " + fish.bait;
    } else {
        bait.textContent = "필요 미끼 : " + fish.bait;
    }

    card.appendChild(bait);
}

card.appendChild(images);

    return card;
}

// 지역별 제목 생성
function createRegionTitle(region, fishGroup) {
    const title = document.createElement("h2");
    title.className = "region-title";

    const count = fishGroup.filter(
        fish => collected.includes(fish.id)
    ).length;

    title.textContent =
        `${region} (${count}/${fishGroup.length})`;

    return title;
}

// 물고기 목록 표시
function renderFish() {
    fishList.replaceChildren();

    const keyword = searchInput.value
        .trim()
        .toLowerCase();

    let filtered = fishData.filter(fish => {
        const number = String(fish.id).padStart(2, "0");

        const matchesSearch =
    fish.name.toLowerCase().includes(keyword) ||
    getRegions(fish).some(
    region => region.toLowerCase().includes(keyword)
) ||
    number.includes(keyword) ||
    (fish.bait || "").toLowerCase().includes(keyword);

        const matchesCompleted =
            !hideCompleted.checked ||
            !collected.includes(fish.id);

        return matchesSearch && matchesCompleted;
    });

    // DLC 및 본편 필터
    if (currentTab === "dlc") {
        filtered = filtered.filter(fish => fish.id <= 22);
    }

    if (currentTab === "base") {
        filtered = filtered.filter(fish => fish.id > 22);
    }

    // 도감 번호 순서
    filtered.sort((a, b) => a.id - b.id);

    // 검색 결과가 없는 경우
    if (filtered.length === 0) {
        const empty = document.createElement("p");
        empty.className = "empty-message";
        empty.textContent = "표시할 물고기가 없습니다.";

        fishList.appendChild(empty);
        return;
    }

    // 지역별 분류
    if (currentTab === "region") {
        const groups = new Map();

        filtered.forEach(fish => {
    getRegions(fish).forEach(region => {
        if (!groups.has(region)) {
            groups.set(region, []);
        }

        groups.get(region).push(fish);
    });
});

        groups.forEach((group, region) => {
            const allInRegion = fishData.filter(
    fish => getRegions(fish).includes(region)
);

            fishList.appendChild(
                createRegionTitle(region, allInRegion)
            );

            group.forEach(fish => {
                fishList.appendChild(createFishCard(fish));
            });
        });

    } else {
        filtered.forEach(fish => {
            fishList.appendChild(createFishCard(fish));
        });
    }
}

// 탭 버튼 이벤트
tabButtons.forEach(button => {
    button.addEventListener("click", () => {
        tabButtons.forEach(item => {
            item.classList.remove("active");
        });

        button.classList.add("active");

        currentTab = button.dataset.tab;

        renderFish();
    });
});

// 검색 및 필터 이벤트
searchInput.addEventListener("input", renderFish);
hideCompleted.addEventListener("change", renderFish);

// 웹사이트 시작
loadFish();
