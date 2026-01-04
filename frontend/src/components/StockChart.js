import React from 'react';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Title,
    Tooltip,
    Legend,
} from 'chart.js';
import { Line } from 'react-chartjs-2';
import { format } from 'date-fns';

ChartJS.register(
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Title,
    Tooltip,
    Legend
);

const StockChart = ( { data, symbol } ) => {
    if ( !data || data.length === 0 ) {
        return <div>No data available</div>;
    }

    // Sort data by date (oldest first for chart)
    const sortedData = [...data].reverse();

    const chartData = {
        labels: sortedData.map( item => format( new Date( item.date ), 'MMM dd' ) ),
        datasets: [
            {
                label: 'Close Price',
                data: sortedData.map( item => item.close_price ),
                borderColor: 'rgb(75, 192, 192)',
                backgroundColor: 'rgba(75, 192, 192, 0.2)',
                tension: 0.1,
            },
            {
                label: '7-Day MA',
                data: sortedData.map( item => item.moving_avg_7 ),
                borderColor: 'rgb(255, 99, 132)',
                backgroundColor: 'rgba(255, 99, 132, 0.2)',
                tension: 0.1,
                borderDash: [5, 5],
            },
        ],
    };

    const options = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                position: 'top',
            },
            title: {
                display: true,
                text: `${symbol} - Stock Price Movement`,
            },
            tooltip: {
                mode: 'index',
                intersect: false,
                callbacks: {
                    label: function ( context ) {
                        let label = context.dataset.label || '';
                        if ( label ) {
                            label += ': ';
                        }
                        if ( context.parsed.y !== null ) {
                            label += new Intl.NumberFormat( 'en-IN', {
                                style: 'currency',
                                currency: 'INR'
                            } ).format( context.parsed.y );
                        }
                        return label;
                    }
                }
            },
        },
        interaction: {
            mode: 'nearest',
            axis: 'x',
            intersect: false,
        },
        scales: {
            x: {
                display: true,
                title: {
                    display: true,
                    text: 'Date'
                }
            },
            y: {
                display: true,
                title: {
                    display: true,
                    text: 'Price (₹)'
                },
                ticks: {
                    callback: function ( value ) {
                        return '₹' + value.toLocaleString();
                    }
                }
            }
        },
    };

    return (
        <div className="chart-container">
            <Line data={chartData} options={options} />
        </div>
    );
};

export default StockChart;