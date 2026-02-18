const API_KEY = "demo";
let chart;
let previousPrice = null;

async function loadStock() {
    const symbol = document.getElementById("stockSymbol").value.toUpperCase();
    if (!symbol) {
        alert("Enter a stock symbol!");
        return;
    }

    fetchStockData(symbol);
    setInterval(() => fetchStockData(symbol), 60000);
}

async function fetchStockData(symbol) {
    try {
        const response = await fetch(
            `https://www.alphavantage.co/query?function=TIME_SERIES_INTRADAY&symbol=${symbol}&interval=5min&apikey=${API_KEY}`
        );

        const data = await response.json();
        const timeSeries = data["Time Series (5min)"];
        if (!timeSeries) return;

        const times = Object.keys(timeSeries).slice(0, 12).reverse();
        const prices = times.map(t => parseFloat(timeSeries[t]["4. close"]));

        const currentPrice = prices[prices.length - 1];

        document.getElementById("companyName").innerText = symbol;
        document.getElementById("lastUpdated").innerText = new Date().toLocaleTimeString();

        const priceElement = document.getElementById("stockPrice");
        priceElement.innerText = "$" + currentPrice.toFixed(2);

        if (previousPrice !== null) {
            if (currentPrice > previousPrice) {
                priceElement.style.color = "#22c55e";
            } else if (currentPrice < previousPrice) {
                priceElement.style.color = "#ef4444";
            }
        }

        previousPrice = currentPrice;

        renderChart(times, prices);

    } catch (error) {
        console.error(error);
    }
}

function renderChart(labels, data) {
    const ctx = document.getElementById("stockChart");

    if (chart) chart.destroy();

    chart = new Chart(ctx, {
        type: "line",
        data: {
            labels: labels,
            datasets: [{
                label: "Stock Price",
                data: data,
                borderColor: "#3b82f6",
                backgroundColor: "rgba(59,130,246,0.2)",
                fill: true,
                tension: 0.4
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: {
                    labels: { color: "white" }
                }
            },
            scales: {
                x: {
                    ticks: { color: "white" }
                },
                y: {
                    ticks: { color: "white" }
                }
            }
        }
    });
}
