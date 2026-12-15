# Numerical Solution of SODEs: Python exam solution code

Python code transcribed from the supplied 2023 and 2025 exam solution PDFs, grouped by the question text. PDF line numbers and page breaks have been removed, and whitespace and quotation marks normalized. Repeated listings are included once and cross-referenced. The code has not otherwise been corrected or modernized.

Some scripts use large sample sizes and considerable memory. The 2023 Question 2(d) Python listing uses zero-based array indices as sample counts on its plots and in its fit; this is retained from the solution. For $a=4/5$, the theoretical second moment is infinite, so its finite empirical error is not a finite theoretical $L^2$ error.

## Fall 2023

### Question 1(c): logistic inversion

Generate logistic samples by applying the inverse distribution function to uniform samples. The Python listing also compares a histogram with the density.

**Python** (Code 2, p. 2):

```python
import numpy as np
import matplotlib.pyplot as plt

def Logistic(N):
    u = np.random.rand(N)  # (1P)
    x = -np.log(1/u - 1)  # (1P)
    return x

############################################
# You do not need to change the code below #
############################################

def Logistic_plot():
    x = Logistic(int(1e4))

    # Plot histogram
    plt.hist(x, bins=100, density=True, alpha=0.7, label='Sampled values')

    # Plot probability density function
    xplot = np.linspace(min(x), max(x), 1000)
    density = np.exp(-xplot) / (1 + np.exp(-xplot))**2
    plt.plot(xplot, density, 'r', linewidth=1.5, label='Probability density')

    plt.xlabel('Realized values')
    plt.legend()
    plt.show()

# Call the function to generate the plot
Logistic_plot()
```

### Question 1(f): logistic acceptance-rejection

Sample from the logistic distribution using Cauchy proposals and an acceptance-rejection test. The PDF caption calls the listing 1(e), but it appears under 1(f).

**Python** (Code 4, pp. 3–4):

```python
import numpy as np
import matplotlib.pyplot as plt
from scipy.stats import t

def LogisticAR(N):
    x = []
    while len(x) < N:  # (1P)
        u = t.rvs(1)  # (1P)
        if 1 / (1 + u**2) * np.random.rand() <= np.exp(-u) / (1 + np.exp(-u))**2:  # (1P)
            x.append(u)
    return np.array(x)

############################################
# You do not need to change the code below #
############################################

def Logistic_plot():
    x = LogisticAR(int(1e4))

    # Plot histogram
    plt.hist(x, bins=100, density=True, alpha=0.7, label='Sampled values')

    # Plot probability density function
    xplot = np.linspace(min(x), max(x), 1000)
    density = np.exp(-xplot) / (1 + np.exp(-xplot))**2
    plt.plot(xplot, density, 'r', linewidth=1.5, label='Probability density')

    plt.xlabel('Realized values')
    plt.legend()
    plt.show()

# Call the function to generate the plot
Logistic_plot()
```

The original exponential expressions may overflow for extreme Cauchy proposals; the listings are retained as printed.

### Question 2(d): Monte Carlo for singular integrands

Estimate $\int_0^1u^{-a}\,du$ for $a=2/5$ and $a=4/5$; repeat simulations and plot empirical errors and fitted rates.

**Python** (Code 7, pp. 8–9):

```python
import numpy as np
import matplotlib.pyplot as plt
# You may import any modules/packages that you need

# The Monte Carlo method is applied to approximate \int_0^1 u^{-a}du,
# where a in (0,1) is an input parameter of the function.
#
# Output MC_err: 1 x N vector containing in column n the L^2-error of the
# MC estimator based on n MC samples and K iterations.
#
# Input: a: coefficient a in f(u)=u^-a
#        N: maximal number of MC samples per iteration
#        K: number of iterations

def monte_carlo_error_sol(N, K, a):
    exact_mean = 1 / (1 - a)  # exact values of the integral \int_0^1 u^{-a}du (1P)
    MC_err = np.zeros(N)  # initialize the output vector (1P)

    for k in range(K):  # repeat the MC sampling K times
        U = np.random.rand(N)
        X = U**(-a)  # (1P) for the correct sampling of X
        EN = np.cumsum(X) / np.arange(1, N + 1)
        MC_err += (EN - exact_mean)**2

    MC_err = np.sqrt(MC_err/K)  # (1P) for the correct MC_err
    return MC_err

# Set parameters
Nmin = 10
Nmax = 10**5
np_val = 10
K = 10**3
np.random.seed(1234)

# Compute L^2 errors
MC_err1 = monte_carlo_error_sol(Nmax, K, 2/5)  # (1P)
MC_err2 = monte_carlo_error_sol(Nmax, K, 4/5)  # (1P)

# Compute convergence rates
Nv = np.arange(Nmin, Nmax + 1, np_val)-1
r1 = np.polyfit(np.log(Nv), np.log(MC_err1[Nv]), 1)
print('Observed MC convergence rate in L^2 for f_1:', np.abs(r1[0]))
r2 = np.polyfit(np.log(Nv), np.log(MC_err2[Nv]), 1)
print('Observed MC convergence rate in L^2 for f_2:', np.abs(r2[0]))

# Plot the errors
plt.figure(1)
plt.loglog(Nv, MC_err1[Nv], '-', label=r'$f^{(1)}(x)=x^{-2/5}$')
plt.loglog(Nv, MC_err2[Nv], '-', label=r'$f^{(2)}(x)=x^{-4/5}$')
plt.legend(loc='upper right', fontsize=12)
plt.grid(True)
plt.xlabel('Number N of MC samples')
plt.ylabel('$L^2$-error')
plt.title('Monte Carlo $L^2$-error')
plt.xticks(fontsize=12)
plt.yticks(fontsize=12)
plt.show()
```

### Question 3(d): strong Euler error for geometric Brownian motion

Simulate coupled Brownian paths at several mesh sizes and compare Euler terminal values with the exact Black–Scholes solution.

**Python** (Code 9, pp. 13–14):

```python
import numpy as np
import matplotlib.pyplot as plt

# SDE parameters
N0 = 10
L = 4
M = 10**5
T = 1
s0 = 1
mu = 0.5
sigma = 0.75

mu_fun = lambda x: mu * x
sigma_fun = lambda x: sigma * x

NL = N0 * 2**L
np.random.seed(123456)

# Paths of Brownian motion on the finest level
W = np.vstack([np.zeros((1, M)), np.sqrt(T/NL) * np.cumsum(np.random.randn(NL, M), axis=0)])  # (2P)

# Values of Y_T for h = T/(N*2^l), l = 0,...,L, and all m = 1,...,M
YT = np.zeros((L+1, M))

# Loop over the levels of mesh refinements
for l in range(L+1):
    N = N0 * 2**l  # (0.5P)
    p = 2**(L-l)  # (0.5P)
    h = T/N  # (0.5P)
    Y = np.zeros((N+1, M))  # (0.5P)
    Y[0, :] = s0  # (1P)

    # Perform N steps of Euler-Maruyama scheme
    for j in range(N):
        dW = W[(j+1)*p, :] - W[j*p, :]  # (1P)
        x = Y[j, :]
        Y[j+1, :] = x + mu_fun(x)*h + sigma_fun(x)*dW  # (2P) this line with the line above

    YT[l, :] = Y[N, :]  # (1P)

# Strong convergence
exact = s0 * np.exp((mu - sigma**2/2) * T + sigma * W[-1, :])
YTerr = np.abs(YT - np.tile(exact, (L+1, 1)))
YTerr1 = np.mean(YTerr, axis=1)  # (3P) all three lines

############################################
# You do not need to change the code below #
############################################

# Compute convergence rates
hv = T / (N0 * 2**(np.arange(0, L+1)))
r1 = np.polyfit(np.log(hv), np.log(YTerr1), 1)
print(f'Strong rate of convergence in L^1 for Euler-Maruyama: {r1[0]}')

# Plotting
plt.figure()
plt.loglog(hv, YTerr1, '-o')
plt.legend(['$L^1$-error'], loc='lower right', fontsize=12)
plt.grid(True)
plt.xlabel('time step size h')
plt.ylabel('strong error')
plt.title('Euler-Maruyama method: strong error')
plt.show()
```

## Autumn 2025

### Question 1(b) and 1(c): Box–Muller and a bivariate normal

Generate independent standard normal pairs using Box–Muller, then apply an affine transformation to obtain the required bivariate normal samples. The Python listings for 1(b) and 1(c) are identical in the PDF and are reproduced once below.

**Python** (Codes 2 and 4, pp. 1–2):

```python
import numpy as np

def NormalBM(N):
    x = np.random.rand(2, N)  # (1p)
    out = np.zeros((2, N))

    for i in range(N):  # (1p)
        r = np.sqrt(-2 * np.log(x[0, i]))  # (1p)
        theta = 2 * np.pi * x[1, i]  # (1p)
        out[:, i] = [r * np.cos(theta), r * np.sin(theta)]  # (1p)

    return out

def Normal(N):
    return np.array([[2], [0]]) + np.array([[2, 0], [1, 1]]) @ NormalBM(N)  # (1p)
```

### Question 1(f) and 1(g): Gumbel sampling and mean

Generate Gumbel samples by inversion, compare the histogram to the density, and estimate the mean with a 95% confidence interval. The PDF places the first listing under 1(f), although its caption says 1(h). Its Python listings for 1(f) and 1(g) are identical and are reproduced once.

**Python** (Codes 6 and 8, pp. 3–5):

```python
import numpy as np
import matplotlib.pyplot as plt

def Gumbel(N):
    x = np.random.rand(N)  # uniform(0,1)
    return -np.log(-np.log(x))  # Gumbel transform


def GumbelPlot():
    N = 10000
    X = Gumbel(N)

    # Histogram normalized as PDF
    plt.figure(figsize=(8,5))
    plt.hist(X, bins=50, density=True, alpha=0.6, label="Empirical (hist)")

    # Theoretical Gumbel PDF
    xgrid = np.linspace(np.min(X), np.max(X), 500)
    f = np.exp(-xgrid - np.exp(-xgrid))  # Gumbel PDF

    plt.plot(xgrid, f, linewidth=2, label="Theoretical PDF")
    plt.xlabel("x")
    plt.ylabel("Density")
    plt.title("Gumbel Distribution: Histogram vs PDF")
    plt.legend()
    plt.grid(True)
    plt.show()

GumbelPlot()

def GumbelE(N):
    X = Gumbel(N)
    est_var = np.var(X, ddof=1)  # sample variance
    x = np.mean(X)  # sample mean

    # 95% CI with your formula
    CI_half = 1.96 * np.sqrt(est_var / N)

    AM = x - CI_half
    BM = x + CI_half

    print(f"Expectation: {x}. Interval: ({AM}, {BM}).")

# GumbelE(10000)
```

### Question 2(b): rectangle rule for an area

Approximate the area of a union of two regions with a two-dimensional right-rectangle rule. The Python listing also plots the error and estimates its convergence rate.

**Python** (Code 10, pp. 6–7):

```python
import numpy as np
import matplotlib.pyplot as plt

def rec2d(n):
    def f(x, y):
        return ((x - 0.5)**2 + y**2 <= 0.25) | (x**2 + (y - 0.5)**2 <= 0.25)  # 1p

    A = np.linspace(1/n, 1, n)  # 1p
    X, Y = np.meshgrid(A, A)

    Z = np.sum(f(X.ravel(), Y.ravel())) / n**2  # 1p
    return Z

# main part
exact = 0.125 * np.pi + 0.25
n = 2 ** np.arange(6, 10)  # 2.^(6:9)
error = np.zeros(4)

for i in range(4):
    error[i] = abs(rec2d(n[i]) - exact)

plt.figure()
plt.loglog(n, error, linewidth=2, marker='*')
plt.xlabel('n')
plt.ylabel('absolute value of error')

# convergence rate via linear fit in log-log space
sfdm = np.polyfit(np.log(1.0 / n), np.log(error), 1)
print('Convergence rate:', sfdm[0])

plt.show()
```

### Question 2(e): Monte Carlo area estimation

Estimate the same area by sampling uniform points in the unit square and averaging the region indicator. The Python listing plots repeated estimates against the exact area.

**Python** (Code 12, pp. 8–9):

```python
import numpy as np
import matplotlib.pyplot as plt

def MonteCarlo(n):
    x = np.random.rand(2, n)  # 1p
    X = x[0, :]
    Y = x[1, :]

    vals = (((X - 0.5)**2 + Y**2 <= 0.25) |
            (X**2 + (Y - 0.5)**2 <= 0.25))  # 1p

    I = np.mean(vals)  # 1p
    return I


def MonteCarloPlot():
    # reproducible
    np.random.seed(123)

    Int = np.zeros(25)  # Store MC estimates
    k = np.zeros(25)    # Store corresponding values of k

    # exact integral = area of A union B
    exact_val = np.pi / 8 + 1/4

    # Compute realizations for each k from 2 to 6
    idx = 0
    for j in range(2, 7):  # 2:6 in MATLAB
        for i in range(5):  # 1:5
            Int[idx] = MonteCarlo(10**j)
            k[idx] = j
            idx += 1

    # Plot results
    plt.figure()
    plt.plot(k, Int, '*')
    plt.xlabel('k (sample size = 10^k)')
    plt.ylabel('MC estimate')
    plt.title('Monte Carlo estimator of area(A union B)')

    # horizontal line at exact value
    xl = plt.xlim()
    plt.plot(xl, [exact_val, exact_val], 'k--')

    plt.show()

MonteCarloPlot()
```

### Question 3(d): strong Euler error for the sinh SDE

Compare coupled Euler approximations with $X_T=\sinh(\alpha W_T)$ for $X_0=0$, and estimate the strong convergence rate. The solution captions say 3(c), but these listings appear under 3(d).

**Python** (Code 14, pp. 12–13):

```python
import numpy as np
import matplotlib.pyplot as plt

# Parameters
N0 = 10       # Number of steps on coarsest level
L = 4         # Number of refinement steps
M = 10**5     # Number of Monte Carlo samples
T = 1         # Terminal time
x0 = 0        # Initial condition
alpha = 0.5   # Drift/diffusion parameters

# SDE coefficients
mu_fun = lambda x: 0.5 * alpha**2 * x
sigma_fun = lambda x: alpha * np.sqrt(1 + x**2)

# Number of steps on the finest level
NL = N0 * 2**L

# Set random seed for reproducibility
np.random.seed(123456)

# Paths of Brownian motion on the finest level
W = np.vstack([np.zeros((1, M)), np.sqrt(T / NL) * np.cumsum(np.random.randn(NL, M), axis=0)])

# Initialize storage for values of Y_T
YT = np.zeros((L + 1, M))

# Loop over levels of mesh refinements
for l in range(L + 1):
    N = N0 * 2**l        # Number of steps for current level
    p = 2**(L - l)       # Ratio of step sizes
    h = T / N            # Time step size
    Y = np.zeros((N + 1, M))  # Initialize Y values
    Y[0, :] = x0         # Initial condition

    # Perform Euler-Maruyama steps
    for j in range(N):
        dW = W[(1 + j) * p, :] - W[j * p, :]
        x = Y[j, :]
        Y[j + 1, :] = x + mu_fun(x) * h + sigma_fun(x) * dW

    # Store terminal values
    YT[l, :] = Y[-1, :]

# Strong convergence
exact = 0.5 * (np.exp(alpha * W[-1, :]) - np.exp(-alpha * W[-1, :]))  # Exact solution
YTerr = np.abs(YT - exact)  # Strong errors
YTerr1 = np.mean(YTerr, axis=1)  # Mean errors for strong \(L^1\) convergence

# Do not change ant code below!
# Compute time step sizes
hv = T / (N0 * 2**np.arange(L + 1))

# Compute convergence rate
r1 = np.polyfit(np.log(hv), np.log(YTerr1), 1)
print(f"Strong rate of convergence in L^1 for Euler-Maruyama: {r1[0]}")

# Plot results
plt.figure(figsize=(8, 6))
plt.loglog(hv, YTerr1, '-o', label='$L^1$-error')
plt.grid(True, which="both", linestyle='--', linewidth=0.5)
plt.legend(loc='lower right')
plt.xlabel('Time step size $h$')
plt.ylabel('Strong error')
plt.title('Euler-Maruyama method: strong error')
plt.xticks(fontsize=12)
plt.yticks(fontsize=12)
plt.show()
```
