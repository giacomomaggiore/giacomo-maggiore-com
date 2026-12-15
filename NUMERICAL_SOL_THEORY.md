# Numerical SDEs: theory checklist

Based on [NUMERICAL_SOL_EXAM.md](./NUMERICAL_SOL_EXAM.md). Results below include their main assumptions and exam-specific applications.

## 1. Distribution functions and sampling

### CDF and generalized inverse

A cumulative distribution function $F$ is nondecreasing, right-continuous, and satisfies

$$
\lim_{x\to-\infty}F(x)=0,\qquad \lim_{x\to\infty}F(x)=1.
$$

For $0<u<1$, define the **lower generalized inverse**

$$
Q(u)=\inf\{x:F(x)\ge u\}.
$$

- $Q$ is nondecreasing and **left-continuous**, but need not be right-continuous.
- $Q(u)\le x$ if and only if $u\le F(x)$.
- **Inverse transform theorem:** if $U\sim U(0,1)$, then $Q(U)$ has CDF $F$. This remains valid for atoms and flat parts.

A derivative matching a density is not enough to identify a CDF: also check its tail limits.

### Acceptance–rejection

Given target density $f$, proposal density $g$, and a finite constant $C$ such that $f\le Cg$:

1. Draw $Y\sim g$ and an independent $U\sim U(0,1)$.
2. Accept $Y$ when $U\le f(Y)/(Cg(Y))$.

The accepted value has density $f$; the acceptance probability is $1/C$, and the expected number of proposals is $C$. If $f/g$ is unbounded, no finite envelope exists.

**Examples**

- Logistic target and Cauchy proposal: $C=\pi$ is valid.
- Logistic target and normal proposal: no finite $C$ exists because the logistic tail is heavier.
- Standard normal target and Cauchy proposal: the optimal envelope is $\sqrt{2\pi/e}$; $C=3$ is valid but less efficient.

### Useful distributions

- **Logistic:** $F(x)=(1+e^{-x})^{-1}$ and $Q(u)=\log u-\log(1-u)$.
- **Gumbel:** $F(x)=e^{-e^{-x}}$ and $Q(u)=-\log(-\log u)$. Equivalently, $X=-\log Y$ for $Y\sim\operatorname{Exp}(1)$.
- For that Gumbel variable, $\varphi_X(t)=\Gamma(1-it)$ and $\mathbb E[X]=-\Gamma'(1)\approx0.5772$.

See the sampling theory and worked sampling examples in the exam guide.

---

## 2. Gaussian vectors and characteristic functions

### Gaussian transformations

If $Z\sim N(0,I_d)$, then

$$
AZ+\mu\sim N(\mu,AA^\top).
$$

A symmetric matrix $\Sigma=\begin{pmatrix}a&b\\b&c\end{pmatrix}$ is a valid covariance matrix precisely when

$$
a\ge0,\qquad c\ge0,\qquad ac-b^2\ge0.
$$

Zero determinant is allowed, but the resulting Gaussian is singular and need not have a two-dimensional density.

### Generating independent normals

- **Box–Muller:** for independent uniforms,

  $$
  R=\sqrt{-2\log U_1},\quad \Theta=2\pi U_2,\quad
  (Z_1,Z_2)=(R\cos\Theta,R\sin\Theta).
  $$

  The two outputs are independent $N(0,1)$ variables.

- **Marsaglia polar:** draw uniformly in $[-1,1]^2$ and accept when $0<S=V_1^2+V_2^2<1$. Return

  $$
  (V_1,V_2)\sqrt{\frac{-2\log S}{S}}.
  $$

  Acceptance probability is $\pi/4$; expected uniform draws per normal pair are $8/\pi$.

### Characteristic functions

$$
\varphi_X(u)=\mathbb E[e^{iuX}].
$$

- A characteristic function uniquely determines the law.
- $\varphi_{aX}(u)=\varphi_X(au)$; independent sums multiply characteristic functions.
- If $X\sim N(m,v)$, then $\varphi_X(u)=e^{ium-vu^2/2}$.
- If $\mathbb E|X|<\infty$, then $\varphi_X'(0)=i\mathbb E[X]$.
- **Lévy continuity theorem:** pointwise convergence of characteristic functions to a limit continuous at zero implies convergence in distribution to the law represented by that limit.

See Gaussian simulation in the exam guide.

---

## 3. Monte Carlo convergence and uncertainty

Let $Y_1,\dots,Y_N$ be i.i.d., with $\mathbb E Y_i=I$, and define $\hat I_N=N^{-1}\sum_iY_i$.

### Unbiasedness, MSE and probability convergence

If $Y_1\in L^2$, then

$$
\mathbb E[\hat I_N]=I,\qquad
\operatorname{MSE}(\hat I_N)=\frac{\operatorname{Var}(Y_1)}{N},\qquad
\operatorname{RMSE}(\hat I_N)=\frac{\sqrt{\operatorname{Var}(Y_1)}}{\sqrt N}.
$$

Independence eliminates the cross terms. Chebyshev gives

$$
\mathbb P(|\hat I_N-I|>\varepsilon)
\le\frac{\operatorname{Var}(Y_1)}{N\varepsilon^2}\to0.
$$

- **Strong law:** the weaker assumption $\mathbb E|Y_1|<\infty$ already gives $\hat I_N\to I$ almost surely.
- Finite mean does **not** imply finite variance. A sample mean can converge almost surely while its MSE is infinite for every finite $N$.
- For uniform integration on a unit domain, an $O(N^{-1})$ MSE bound for all $N$ is equivalent to $f\in L^2$: necessity follows by taking $N=1$.

### CLT and confidence interval

For finite positive variance, the CLT and sample-variance consistency give the asymptotic 95% interval

$$
\hat I_N\pm1.96\frac{s_N}{\sqrt N},
\qquad
s_N^2=\frac1{N-1}\sum_{i=1}^N(Y_i-\hat I_N)^2.
$$

It estimates the **mean**, not the spread of individual observations, and is not generally an exact finite-sample guarantee.

### Singular integrands

For $U\sim U(0,1)$ and $a>0$,

$$
\mathbb E[U^{-ap}]<\infty \quad\Longleftrightarrow\quad ap<1.
$$

Thus $U^{-4/5}$ has finite mean but infinite variance.

For $f_s(x,y)=(x^2+y^2)^{s/2}$ on $[0,1]^2$, polar coordinates give

$$
f_s\in L^p\quad\Longleftrightarrow\quad s>-\frac2p.
$$

In particular, its integral is finite for $s>-2$, and its second moment is finite for $s>-1$. For $s>-2$,

$$
I_s=\int_{[0,1]^2}f_s
=\frac{2}{s+2}\int_0^1(1+t^2)^{s/2}\,dt.
$$

The radial Jacobian contributes the essential extra factor $r$.

See Monte Carlo and moments and radial integrability in the exam guide.

---

## 4. Rectangle quadrature and indicator functions

For an $\alpha$-Hölder function on $[0,1]^2$, the right rectangle rule with $n$ subdivisions per side has error $O(n^{-\alpha})$.

Do **not** apply this global Hölder bound directly to a singular integrand or a discontinuous indicator:

- For $f_s=r^s$, separate cells near the singularity from the far field. The exam examples satisfy

  $$
  I_{-1/2}-R_n=\Theta(n^{-1}),\qquad
  I_{-3/2}-R_n=\Theta(n^{-1/2}).
  $$

- For an indicator whose boundary consists of finitely many finite-length smooth arcs, only $O(n)$ boundary cells can contribute error; each contributes at most $O(n^{-2})$. Hence the error is $O(n^{-1})$.

A grid with resolution $n$ uses $n^2$ function evaluations, so $O(n^{-1})$ is $O(K^{-1/2})$ in terms of $K=n^2$ evaluations.

For a unit-domain area estimator $Y=\mathbf1_A(U)$, $Y$ is Bernoulli with parameter $I=|A|$:

$$
\operatorname{Var}(Y)=I(1-I),\qquad
\operatorname{MSE}(\hat I_N)=\frac{I(1-I)}N.
$$

See rectangle rates and the boundary-cell argument in the exam guide.

---

## 5. Brownian motion and Itô calculus

### Brownian increments

For $d$-dimensional Brownian motion,

$$
W_t-W_s\sim N(0,(t-s)I_d),\qquad
W_t-W_s\ \text{is independent of }\mathcal F_s.
$$

Therefore

$$
\|W_t-W_s\|_{L^2}=\sqrt{d|t-s|}.
$$

This proves continuity as an $L^2$-valued map; it is a different statement from pathwise continuity.

For deterministic $g\in L^2([0,t])$, the Itô integral is centered Gaussian, and the **Itô isometry** gives

$$
\operatorname{Var}\!\left(\int_0^t g(s)\,dW_s\right)
=\int_0^t g(s)^2\,ds.
$$

### Itô's formula

If $dX_t=a_tdt+b_tdW_t$ and $G\in C^{1,2}$, then

$$
dG(t,X_t)=
\left(G_t+a_tG_x+\tfrac12b_t^2G_{xx}\right)dt
+b_tG_x\,dW_t.
$$

A particularly useful identity is

$$
\int_t^{t+h}(W_s-W_t)\,dW_s
=\frac{(\Delta W)^2-h}{2}.
$$

It follows by applying Itô's formula to $(W_s-W_t)^2$.

See Brownian motion and Itô calculus in the exam guide.

---

## 6. SDE existence, uniqueness and regularity

### Global existence and pathwise uniqueness

A standard sufficient theorem assumes measurable coefficients, **uniform global spatial Lipschitz** and **linear-growth** bounds, and a suitable $\mathcal F_0$-measurable initial condition. It gives a continuous adapted solution and pathwise uniqueness on $[0,T]$.

A global Lipschitz bound plus uniformly bounded coefficient values at zero implies linear growth.

**Pathwise uniqueness** means solutions with the same initial value and Brownian motion on the same stochastic basis agree at all times on a single probability-one event. It is stronger than equality of marginal laws.

### Local theorem

Local Lipschitzness gives uniqueness up to the lifetime of the maximal solution. It does **not** alone rule out explosion or establish global existence. Thus, without a non-explosion argument, say **at most one global solution**.

### Hölder regularity

Under the global assumptions, the course moment estimate gives

$$
\|X_t-X_s\|_p\le C|t-s|^{1/2}.
$$

For fixed $p>2$, **Kolmogorov's continuity criterion** yields pathwise Hölder exponents

$$
0<\gamma<\frac12-\frac1p.
$$

With the localization argument described in the guide, one obtains all $\gamma<1/2$ under the stated global assumptions. The endpoint $1/2$ is not guaranteed: Brownian motion is a counterexample.

Separately, $C^{3,1/2}$ means $f\in C^3$ and $f'''$ is $1/2$-Hölder.

---

## 7. Explicit SDE solutions

### Geometric Brownian motion

For

$$
dS_t=\mu S_t\,dt+\sigma S_t\,dW_t,
$$

the unique solution is

$$
S_t=S_0\exp\!\left((\mu-\tfrac12\sigma^2)t+\sigma W_t\right).
$$

The $-\sigma^2/2$ correction is required by Itô's formula.

### Sinh example

For

$$
dX_t=\tfrac12\alpha^2X_t\,dt
+\alpha\sqrt{1+X_t^2}\,dW_t,
$$

the unique solution with deterministic initial value is

$$
X_t=\sinh\!\left(\operatorname{arsinh}(X_0)+\alpha W_t\right).
$$

The transform $\operatorname{arsinh}$ makes the diffusion constant and cancels the transformed drift.

### Ornstein–Uhlenbeck process

For $a,b>0$ and $dX_t=-aX_tdt+b\,dW_t$,

$$
X_t=e^{-at}Z+b\int_0^t e^{-a(t-s)}\,dW_s.
$$

If $Z$ is independent of the Brownian motion, the integral is centered Gaussian with variance

$$
v(1-e^{-2at}),\qquad v=\frac{b^2}{2a}.
$$

Consequently,

$$
\varphi_{X_t}(u)
=\varphi_Z(e^{-at}u)
e^{-v(1-e^{-2at})u^2/2},
\qquad
X_t\Rightarrow N(0,v)\quad(t\to\infty).
$$

The invariant law is $N(0,v)$. If $X_{t'}$ has this law at one finite $t'>0$, then $Z$ must already have it. An arbitrary initial law does **not** generally give a Gaussian finite-time law.

See explicit solutions and OU theory in the exam guide.

---

## 8. Convergence modes and numerical schemes

### Convergence modes

For $D_n=Y_T^n-X_T$:

- **In probability:** $\mathbb P(|D_n|>\varepsilon)\to0$ for every $\varepsilon>0$.
- **Almost surely:** $D_n\to0$ on one probability-one event.
- **Strongly in $L^p$:** $\mathbb E|D_n|^p\to0$.
- **Weak SDE convergence:** convergence of expectations against specified test functions.

Almost-sure and $L^p$ convergence each imply convergence in probability; neither generally implies the other. Equal terminal laws give zero weak error, but do not imply zero strong error.

### Euler–Maruyama

$$
Y_{k+1}=Y_k+h\mu(t_k,Y_k)+\sigma(t_k,Y_k)\Delta W_k.
$$

Under the applicable global regularity and time-regularity assumptions, the standard grid/terminal strong order is $1/2$.

For **linear interpolation**, distinguish

$$
\left\|\sup_{t\le T}|X_t-\bar Y_t|\right\|_p
=O\!\left(\sqrt{\frac{1+\log n}{n}}\right)
$$

from

$$
\sup_{t\le T}\|X_t-\bar Y_t\|_p=O(n^{-1/2}).
$$

The supremum is inside the norm in the first expression.

### Scalar Milstein

$$
Y_{k+1}=Y_k+h\mu(Y_k)+\sigma(Y_k)\Delta W_k
+\frac12\sigma(Y_k)\sigma'(Y_k)\bigl((\Delta W_k)^2-h\bigr).
$$

Under suitable regularity, its grid strong order is $1$; its **generic weak order is $1$**, not $2$. The correction uses the *same* Brownian increment as the Euler term.

### Weak order two

For time-homogeneous coefficients, the generator is

$$
L=\mu\partial_x+\tfrac12\sigma^2\partial_{xx},
\qquad
P_h\phi=\phi+hL\phi+\tfrac12h^2L^2\phi+O(h^3).
$$

A suitable **Milstein–Talay** scheme matches the necessary one-step terms. Under its smoothness and stability assumptions, local weak error $O(h^3)$ leads to global weak error $O(h^2)$.

If the stronger expansion $I_h=I+ch+O(h^2)$ holds with the same $c$ on both meshes, **Richardson extrapolation** gives

$$
2I_{h/2}-I_h=I+O(h^2).
$$

An $O(h)$ bound alone is insufficient to justify the cancellation.

See approximation theory and weak order two in the exam guide.

---

## 9. Superlinear drift: Euler can fail

For

$$
dX_t=(X_t-X_t^3)\,dt+\alpha\sqrt{1+X_t^2}\,dW_t,
\qquad \alpha\ne0,
$$

local Lipschitzness gives a maximal solution. A Lyapunov argument with $V(x)=1+x^2$ gives

$$
LV(x)\le (2+\alpha^2)V(x),
$$

which, after stopping and applying Gronwall, establishes non-explosion. Higher-order Lyapunov functions establish finite moments.

Nevertheless, explicit Euler's numerical moments and error moments diverge in this example as the grid is refined. Rare large excursions can dominate expectations even when typical paths behave well. Almost-sure convergence and divergence of moments are therefore not contradictory.

Possible alternatives include **drift-implicit Euler**, **drift taming**, or **whole-increment taming**. Their convergence rates require a theorem for the particular method; they do not follow merely from writing the update.

See the cubic-drift analysis in the exam guide.

---

## 10. SDE Monte Carlo and MLMC

For $I=\mathbb E[\phi(X_T)]$, let $I_h=\mathbb E[\phi(Y_T^h)]$ and average $M$ independent numerical payoffs. Then

$$
\operatorname{MSE}
=(I-I_h)^2+\frac{\operatorname{Var}(\phi(Y_T^h))}{M}.
$$

If the bias is $O(h^r)$ and the payoff variance is uniformly bounded,

$$
\operatorname{RMSE}=O(h^r+M^{-1/2}).
$$

Balancing these bounds gives $M\asymp h^{-2r}$. With cost $O(M/h)$, the work scale for accuracy $\varepsilon$ is $O(\varepsilon^{-2-1/r})$.

For a Lipschitz call payoff, the strong Euler rate directly gives a weak-bias **upper bound** $O(h^{1/2})$. A first-order weak result requires separate justification for the nonsmooth payoff.

**MLMC telescope:**

$$
\mathbb E[P_L]
=\mathbb E[P_0]+\sum_{\ell=1}^L\mathbb E[P_\ell-P_{\ell-1}].
$$

Couple each fine/coarse pair using the same Brownian path. This can reduce correction variance; the finest-level discretization bias remains.

For a strong-error experiment, the approximation and exact comparator must use the **same** Brownian path. Otherwise the estimated difference is not the intended pathwise error.

See SDE Monte Carlo and the call payoff example in the exam guide.
