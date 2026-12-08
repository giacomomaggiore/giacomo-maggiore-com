# Numerical Solution of SDEs: exam study guide

Sources: [course notes](wiki/public/notes/20-numerical-solution-sde.mdx), [HS23](exams/HS23.pdf), [HS24](exams/HS24.pdf), [HS25](exams/HS25.pdf), and [FS26](exams/FS26.pdf). HS25 and FS26 have the same question text; below, **25/26** refers to either file. The final table maps all 61 distinct lettered parts to the worked solutions. The examples use Python, but the algorithms also translate directly to MATLAB.

## Part I — Theory to know before solving the exercises

### T1. Distribution functions, inversion, and rejection

**Course references:** [§1.1 Probability foundations and acceptance–rejection](wiki/public/notes/20-numerical-solution-sde.mdx#1.1), [§1.2 Pseudorandom numbers](wiki/public/notes/20-numerical-solution-sde.mdx#1.2), [§3.1 Generalized inverse definition, inversion theorem, and inverse-properties lemma](wiki/public/notes/20-numerical-solution-sde.mdx#3.1).

- A CDF is right-continuous and nondecreasing, with limits $0$ and $1$ at the two tails. To identify a differentiable CDF from a density, match its derivative and check the endpoint limits. A derivative calculation alone leaves an additive constant undetermined.
- The **lower generalized inverse** is $Q(u)=\inf\{x:F(x)\ge u\}$ for $0<u<1$. It is nondecreasing and **left-continuous**. Right-continuity of $F$ gives $Q(u)\le x\iff u\le F(x)$. To see left-continuity, take $u_k\uparrow u$; for any $x<Q(u)$, $F(x)<u$, so eventually $Q(u_k)>x$, while always $Q(u_k)\le Q(u)$. Thus $Q(u_k)\to Q(u)$. Also $\mathbb P(Q(U)\le x)=F(x)$ for $U\sim U(0,1)$, including when $F$ has atoms or flat stretches.
- **Acceptance–rejection:** choose a proposal density $g$ and a finite envelope $C$ with $f\le Cg$ for the target density $f$. Draw $Y\sim g$ and an independent $U\sim U(0,1)$; accept if $U\le f(Y)/(Cg(Y))$. Indeed, $\mathbb P(Y\in B,\text{accept})=\int_B f(y)\,dy/C$. The acceptance probability is $1/C$ and the mean number of proposals per accepted draw is $C$. Use fresh independent draws on every trial. If $f/g$ is unbounded, this proposal cannot work with any finite $C$.
- **Pseudorandom seeds:** a fixed seed reproduces an experiment; it is not a reason to reset the RNG between independent repetitions. Draw all repetitions from one stream or use independent substreams.

### T2. Gaussian simulation and characteristic functions

**Course references:** [§3.2 Box–Muller, Marsaglia polar, and affine Gaussian sampling](wiki/public/notes/20-numerical-solution-sde.mdx#3.2), [§7.1 explicit solutions and transforms](wiki/public/notes/20-numerical-solution-sde.mdx#7.1), [§7.2 characteristic-function pricing](wiki/public/notes/20-numerical-solution-sde.mdx#7.2).

- If $Z\sim N(0,I_2)$, then $AZ+\mu\sim N(\mu,AA^\top)$. A symmetric matrix $\Sigma=\begin{pmatrix}a&b\\b&c\end{pmatrix}$ is positive semidefinite iff $a,c\ge0$ and $ac-b^2\ge0$. For $a>0$, take $A=\begin{pmatrix}\sqrt a&0\\b/\sqrt a&\sqrt{c-b^2/a}\end{pmatrix}$. If $a=0$, positive semidefiniteness forces $b=0$; take $A=\operatorname{diag}(0,\sqrt c)$. A singular covariance is allowed for sampling, but its law need not have a two-dimensional density.
- **Box–Muller:** in polar coordinates, the joint standard Gaussian has independent angle $\Theta\sim U(0,2\pi)$ and radius with CDF $1-e^{-r^2/2}$. Set $R=\sqrt{-2\log U_1}$ and $\Theta=2\pi U_2$ and return $(R\cos\Theta,R\sin\Theta)$. The two output coordinates are independent standard normals.
- **Marsaglia polar:** draw $V_1,V_2$ uniformly on $[-1,1]$, put $S=V_1^2+V_2^2$, and reject unless $0<S<1$. The accepted point is uniform in the disk, so its direction is uniform and independent of $S\sim U(0,1)$. Return $(V_1,V_2)\sqrt{-2\log S/S}$. The square-to-disk acceptance probability is $\pi/4$.
- The characteristic function $\varphi_X(u)=\mathbb E[e^{iuX}]$ determines the law. Scaling gives $\varphi_{aX}(u)=\varphi_X(au)$; independent sums multiply characteristic functions. For $X\sim N(m,v)$, $\varphi_X(u)=e^{ium-vu^2/2}$. If $X\in L^1$, then $\varphi_X'(0)=i\mathbb E[X]$. **Lévy's continuity theorem** is used explicitly in HS23: pointwise convergence to a characteristic function continuous at zero gives convergence in distribution.

### T3. Monte Carlo, moments, confidence intervals, and quadrature

**Course references:** [§1.1 CLT and Monte Carlo corollary](wiki/public/notes/20-numerical-solution-sde.mdx#1.1), [§4.1 strong law and exact RMSE theorem](wiki/public/notes/20-numerical-solution-sde.mdx#4.1), [§4.2 sample variance and asymptotically valid CLT intervals](wiki/public/notes/20-numerical-solution-sde.mdx#4.2), [§3.2 rectangle-rule Hölder error, Proposition 2.2.5](wiki/public/notes/20-numerical-solution-sde.mdx#3.2).

For i.i.d. $Y_j$ with mean $I$, put $\hat I_N=N^{-1}\sum_j Y_j$. Linearity gives unbiasedness. If $Y_1\in L^2$, expand the square of $N^{-1}\sum_j(Y_j-I)$: each mixed term has expectation zero by independence and centering. Hence

$$
\mathbb E[(\hat I_N-I)^2]=\frac{\operatorname{Var}(Y_1)}{N},\qquad
\mathbb P(|\hat I_N-I|>\varepsilon)\le \frac{\operatorname{Var}(Y_1)}{N\varepsilon^2}.
$$

The RMSE is the **square root** of the MSE. The strong law needs only $\mathbb E|Y_1|<\infty$ and gives almost-sure convergence, hence convergence in probability. With finite, positive variance, the CLT and consistency of the sample variance give $\sqrt N(\hat I_N-I)/s_N\Rightarrow N(0,1)$, where $s_N^2=\sum_j(Y_j-\hat I_N)^2/(N-1)$. A two-sided asymptotic 95% interval for $I$ is $\hat I_N\pm1.96s_N/\sqrt N$ for $N\ge2$. It is not an exact finite-sample guarantee and does not describe where 95% of the individual draws fall.

Independent uniform coordinates on the unit cube have joint density one. Thus $Y=f(U)$ has mean $\int f$ if $f\in L^1$, and $\mathbb E|Y|^2=\int |f|^2$. **Finite mean is not finite variance.** In particular, an $O(N^{-1})$ MSE bound for all $N$ is equivalent to $f\in L^2$: sufficiency is the variance calculation, and necessity follows by taking $N=1$. For positive heavy-tailed $Y$ with a finite mean but infinite second moment, every finite-$N$ sample mean also has infinite second moment since $\hat I_N\ge Y_1/N$.

The right rectangle rule on $[0,1]^2$ is $R_n[f]=n^{-2}\sum_{i,j=1}^n f(i/n,j/n)$. For an $\alpha$-Hölder function, the cell oscillation bound $|f(x)-f(x_{ij})|\le C(\sqrt2/n)^\alpha$ proves error $O(n^{-\alpha})$. **Do not apply that result directly to either the singular radial functions or a jump indicator.** For these use a near-singularity/far-field split or count cells cut by the boundary. As a cost comparison, $n$ is grid resolution here and costs $n^2$ evaluations; $N$ Monte Carlo draws cost $N$ evaluations.

### T4. Brownian motion, Itô calculus, and well-posedness

**Course references:** [§5.1 filtration, adaptedness, Brownian increments and quadratic variation](wiki/public/notes/20-numerical-solution-sde.mdx#5.1), [§5.2 Itô isometry and Itô's formula](wiki/public/notes/20-numerical-solution-sde.mdx#5.2), [§6.1 global existence and uniqueness, local pathwise uniqueness, and maximal solutions](wiki/public/notes/20-numerical-solution-sde.mdx#6.1), [§7.1 explicit GBM and OU solutions](wiki/public/notes/20-numerical-solution-sde.mdx#7.1).

- On a stochastic basis, $W_t-W_s$ is independent of $\mathcal F_s$ and has law $N(0,(t-s)I_d)$. Therefore $\|W_t-W_s\|_{L^2}=\sqrt{d|t-s|}$. This proves continuity as a map into $L^2$, not a statement about every sample path. For a deterministic square-integrable $g$, $\int_0^t g(s)dW_s$ is centered Gaussian (approximate by sums of independent Gaussian increments), with variance $\int_0^t g(s)^2ds$ by Itô isometry.
- If $dX=a_tdt+b_tdW_t$ and $G\in C^{1,2}$, then $dG(t,X_t)=(G_t+a_tG_x+\tfrac12 b_t^2G_{xx})dt+b_tG_xdW_t$. Use it to verify exact solutions and to obtain $\int_t^{t+h}(W_s-W_t)dW_s=((\Delta W)^2-h)/2$ by taking the square of the increment.
- A sufficient global theorem uses measurable coefficients, a uniform spatial global Lipschitz bound and a uniform linear-growth bound (the latter follows from Lipschitzness and bounded coefficients at zero on $[0,T]$), and an $\mathcal F_0$-measurable $L^p$ initial value with $p\ge2$ in the course theorem. The solution is continuous, adapted, and satisfies the integral equation. **Pathwise uniqueness** means two solutions with the same initial value and Brownian motion on the same basis agree at all times on one event of probability one. It is not merely uniqueness of the marginal laws.
- Local Lipschitzness gives pathwise uniqueness while solutions exist and a unique maximal solution up to its lifetime under the local theorem's hypotheses. It does not prove that lifetime extends to $T$. If the question asks only about uniqueness of a solution on $[0,T]$, say **at most one**, even if global existence has not been shown.
- The course global theorem gives $\|X_t-X_s\|_p\le C|t-s|^{1/2}$. This is an $L^p$ statement. **Kolmogorov's continuity criterion** applied at this fixed $p>2$ gives pathwise Hölder exponents $0<\gamma<1/2-1/p$ (and continuity at $\gamma=0$). To get all $\gamma<1/2$ under the stated global bounds, clip the initial condition, apply the moment bound at arbitrarily high orders to each clipped problem, and use pathwise uniqueness on the increasing initial-data events where the clipped and original values agree. The exponent $1/2$ itself is not guaranteed: Brownian motion is a counterexample. Separately, $C^{3,1/2}([0,1])$ consists of $C^3$ functions whose third derivative obeys $|f'''(x)-f'''(y)|\le C|x-y|^{1/2}$.

### T5. Approximation modes, Euler, Milstein, and weak order two

**Course references:** [§8.1 coefficient and process regularity](wiki/public/notes/20-numerical-solution-sde.mdx#8.1), [§8.2 strong and uniform-strong Euler theorems](wiki/public/notes/20-numerical-solution-sde.mdx#8.2), [§9 Gronwall, almost-sure rates and the local theorem 4.5.1](wiki/public/notes/20-numerical-solution-sde.mdx#9), [§9.2 Euler moment divergence](wiki/public/notes/20-numerical-solution-sde.mdx#9.2), [§9.3 drift-implicit Euler](wiki/public/notes/20-numerical-solution-sde.mdx#9.3), [§9.4 increment taming](wiki/public/notes/20-numerical-solution-sde.mdx#9.4), [§10.3 stochastic Taylor theorem](wiki/public/notes/20-numerical-solution-sde.mdx#10.3), [§11.1–11.3 generators and one-step weak operators](wiki/public/notes/20-numerical-solution-sde.mdx#11.1), [§12 Euler, Milstein, and Milstein–Talay](wiki/public/notes/20-numerical-solution-sde.mdx#12).

For terminal errors $D_n=Y_T^n-X_T$, know three definitions:

- **In probability:** For every $\varepsilon>0$, $\mathbb{P}(|D_n|>\varepsilon)\to0$.
- **Almost surely:** $\mathbb{P}(\lim_{n\to\infty}D_n=0)=1$, equivalently $\mathbb{P}(\limsup_{n\to\infty}|D_n|=0)=1$.
- **Strongly in $L^p$:** $\mathbb{E}[|D_n|^p]\to0$ for the specified $p$, equivalently $\|D_n\|_{L^p}\to0$.

Both almost-sure and $L^p$ convergence imply convergence in probability; the two stronger modes are not interchangeable without further hypotheses. **Weak SDE error** is a difference of expectations against a test function, not a pathwise metric. Equal terminal laws give zero weak error even if the random variables are independent and the strong error is nonzero.

For $h=T/n$, Euler–Maruyama is $Y_{k+1}=Y_k+h\mu(t_k,Y_k)+\sigma(t_k,Y_k)\Delta W_k$. Under the course global regularity hypotheses the fixed-time/grid strong rate is $1/2$; for time-dependent coefficients also check the time regularity needed by the corresponding version of the rate theorem. The course's $p\ge2$ estimate implies the terminal $L^1$ estimate since $\|Z\|_1\le\|Z\|_p$. For the **linearly interpolated** process, the stronger path-supremum statement is

$$
\left\|\sup_{0\le t\le T}|X_t-\bar Y_t|\right\|_p\le C\sqrt{\frac{1+\log n}{n}}.
$$

Compare it with $\sup_t\|X_t-\bar Y_t\|_p=O(n^{-1/2})$ from the course theorem. In the former the worst time may differ from path to path. The additional logarithm comes from taking the maximum of interpolation fluctuations over all intervals. In §9, Gronwall estimates propagate local errors; moment bounds and Borel–Cantelli give almost-sure exponents below $1/2$ when sufficiently many moments are available. The local almost-sure theorem does **not** imply moment convergence for superlinear coefficients.

For scalar Brownian noise, **Milstein** adds $\tfrac12\sigma\,\partial_x\sigma\,[(\Delta W)^2-h]$ to the Euler step. No mixed Lévy areas are needed. Its usual grid strong order is $1$ and its generic weak order is $1$, under the appropriate regularity assumptions. **Milstein–Talay**, the weak second-order stochastic Taylor scheme, is a different method. Under smoothness and stability assumptions it gives local weak error $O(h^3)$ and global weak error $O(h^2)$. The generator $L=\mu\partial_x+\tfrac12\sigma^2\partial_{xx}$ explains the target one-step expansion $P_h\phi=\phi+hL\phi+\tfrac12h^2L^2\phi+O(h^3)$ in the time-homogeneous case. The backward Kolmogorov equation and telescoping the one-step errors over $T/h$ steps connect local and global weak order. The course also discusses [cubature on Wiener space](wiki/public/notes/20-numerical-solution-sde.mdx#11.4); Milstein–Talay is the most direct exam answer.

### T6. One-level SDE Monte Carlo and MLMC

**Course references:** [§13.3 bias–variance identity, general one-level theorem, Monte Carlo Euler, Monte Carlo Milstein–Talay](wiki/public/notes/20-numerical-solution-sde.mdx#13.3), [§13.4 work balancing and MLMC](wiki/public/notes/20-numerical-solution-sde.mdx#13.4).

For $I=\mathbb E[\phi(X_T)]$, put $Z_h=\phi(Y_T^h)$, $I_h=\mathbb E Z_h$, and $\hat I_{h,M}=M^{-1}\sum_{j=1}^M Z_h^{(j)}$. The exact identity is

$$
\operatorname{MSE}(\hat I_{h,M};I)=(I-I_h)^2+\operatorname{Var}(Z_h)/M.
$$

Center the sampling term at $I_h$ to see why its cross term vanishes. If bias is $O(h^r)$ and variance is uniformly bounded, RMSE is $O(h^r+M^{-1/2})$. Balance with $M\asymp h^{-2r}$ (for a nondegenerate sampling variance), and for target accuracy $\varepsilon$ take $h\asymp\varepsilon^{1/r}$ and $M\asymp\varepsilon^{-2}$. With cost proportional to $M/h$ the work scale is $\varepsilon^{-2-1/r}$. For Monte Carlo of a **strong error**, the observations are $A_j=|Y_T^{h,j}-X_T^j|$; the sampling standard error is $\sqrt{\operatorname{Var}(A_j)/M}$, not variance divided by $\sqrt M$.

**MLMC:** write $\mathbb E[\phi(Y_L)]=\mathbb E[\phi(Y_0)]+\sum_{\ell=1}^L\mathbb E[\phi(Y_\ell)-\phi(Y_{\ell-1})]$. Simulate each pair using the same Brownian path. The differences have smaller variance on finer levels, allowing many cheap coarse samples and fewer expensive fine ones. The bias remains the finest-level discretization bias. Distinguish this telescope of **payoff differences** from an empirical strong convergence plot.

## Part II — Worked exercises and implementation recipes

The Python blocks in W1–W4 share one namespace. Run them in order, then run the plot and experiment driver in W9. NumPy supplies the arrays and random draws; SciPy is used only for quadrature, and Matplotlib for plots. The methods do not depend on a particular exam template.

For each exercise, first identify what is being asked for: an exact law or integral, a proof of convergence, a numerical error rate, or an implementation. A histogram checks an implementation but does not prove a law; a fitted slope describes the tested resolutions but does not prove a rate.

Use the numbered **W exercises** as a study sequence. Each subsection names its mock-exam parts. When several parts share a method, the numbered steps show where one answer ends and the next begins. The final coverage table also works in reverse: start with a paper and question, then find the exact W subsection.

### W1. Identify a distribution, invert it, and prove a rejection envelope

**Recognize the task.** Inverse transform sampling starts from a uniform draw and turns it into a draw from the target CDF. Rejection sampling starts from a draw from a different density and corrects that density by retaining only some draws. For a CDF multiple-choice question, check monotonicity, both tail limits, and the derivative on the support; if the support has a finite endpoint, check the CDF there as well. For a strictly increasing continuous CDF, solve $F(x)=u$ with $0<u<1$. To prove the sampler works, write $\mathbb P(F^{-1}(U)\le x)=\mathbb P(U\le F(x))=F(x)$. With atoms or flat sections, use the lower generalized inverse from T1 instead of solving an ordinary equation.

#### W1.1 — Logistic CDF and inversion (HS23 Q1a–c)

1. **(a) Identify the CDF.** Candidate C is $F(x)=(1+e^{-x})^{-1}$. Differentiate: $-(1+e^{-x})^{-2}(-e^{-x})=e^{-x}/(1+e^{-x})^2$, the given density. As $x\to-\infty$, $e^{-x}\to\infty$ and $F(x)\to0$; as $x\to\infty$, $e^{-x}\to0$ and $F(x)\to1$.
2. **(b) Invert and prove the law.** Take reciprocals in $u=(1+e^{-x})^{-1}$ to get $1/u=1+e^{-x}$, hence $e^{-x}=(1-u)/u$ and $Q(u)=\log u-\log(1-u)$. For a uniform $U$, monotonicity gives $\mathbb P(Q(U)\le x)=\mathbb P(U\le F(x))=F(x)$. That proves equality **in distribution**, not equality of two separately generated samples. Check $Q(1/2)=0$ and $Q(1/4)=-\log3$; a sign error would send small uniforms to the right tail.
3. **(c) Implement.** Generate $N$ independent open uniforms, apply $Q$ entrywise, and return an $N\times1$ column. Use `log1p(-u)` to compute $\log(1-u)$ accurately. For the prescribed visual check, overlay $f$ on a density-normalized histogram of $10^4$ draws; see W9.1.

#### W1.2 — Logistic rejection with Cauchy proposals (HS23 Q1d–f)

**Rejection recipe.** First label the target $f$ and the proposal $g$. Check that $g$ is positive wherever $f$ is positive; then bound $f/g$ on the whole support, not just on the range visible in a plot. Symmetry reduces the domain to $x\ge0$ here. After finding any valid $C$, draw $Y\sim g$ and an independent uniform $U$, accept when $U Cg(Y)\le f(Y)$, and repeat until $N$ draws have been accepted. For a small interval $dy$, the chance of drawing there **and** accepting is $g(y)dy\, f(y)/(Cg(y))=f(y)dy/C$. Integrating gives acceptance probability $1/C$, and conditioning on acceptance restores the target density $f$. An envelope need not be optimal; a larger $C$ is correct but slower.

For the Cauchy proposal $g(x)=1/[\pi(1+x^2)]$, the densities are symmetric. For $x\ge0$,

$$
\frac{f(x)}{g(x)}\le \pi(1+x^2)e^{-x}\le\pi.
$$

Thus use $C=\pi$ and a Student-$t$ with one degree of freedom as the Cauchy proposal.

1. **(d) Show the global bound.** Write the ratio as $\pi(1+x^2)e^{-x}/(1+e^{-x})^2$ on $x\ge0$ and drop the denominator, which is at least one. The derivative of the remaining factor, without $\pi$, is $(2x-1-x^2)e^{-x}=-(x-1)^2e^{-x}\le0$. Its value at zero is one. Extend the bound to $x<0$ by symmetry.
2. **(e) State one trial.** Generate $Y$ from the Cauchy and a fresh, independent uniform $U$ for the accept decision. To generate $Y$ using only uniforms, integrate $g$ to obtain $G(y)=1/2+\arctan(y)/\pi$ and invert. The uniform for this inversion and the uniform for acceptance must be different draws. For example, at a proposal $Y=0$, $f(0)=1/4$ and $\pi g(0)=1$, so accept if $U\le1/4$; this conditional probability is not the overall acceptance probability $1/\pi$.
3. **(f) Stop after $N$ acceptances**, not after $N$ proposals. If batching, add only the accepted draws to the output buffer, then request another batch for the unfilled entries. Return the same column shape as `Logistic`. The exam's template prose mentions inversion, but `LogisticAR` requires rejection for the target.

#### W1.3 — Rule out the normal proposal (HS23 Q1g)

Test one tail: as $x\to+\infty$, $(1+e^{-x})^2\to1$ and $f(x)/\phi(x)\sim\sqrt{2\pi}\exp(x^2/2-x)$. Completing the square gives $x^2/2-x=(x-1)^2/2-1/2\to\infty$. Hence no finite envelope can work. This is about the **direction** of the ratio: a normal target with a Cauchy proposal is a different problem (W2.3).

#### W1.4 — Identify, transform, and sample a Gumbel (25/26 Q1d–f)

1. **(d) Identify the CDF.** Candidate B is $F(x)=e^{-e^{-x}}$. The derivative of the inner exponent $-e^{-x}$ is $+e^{-x}$; multiplying by $F(x)$ gives the density. The inner exponent tends to $-\infty$ on the left and to zero on the right, giving limits $0$ and $1$.
2. **(e) Prove the exponential transformation.** The map $y\mapsto-\log y$ decreases. For $Y\sim\operatorname{Exp}(1)$, write $\mathbb P(-\log Y\le x)=\mathbb P(Y\ge e^{-x})=e^{-e^{-x}}$. Use the exponential **survival** probability, not the CDF. At $x=0$ the event is $Y\ge1$, with probability $e^{-1}$, which checks the direction.
3. **(f) Invert and simulate.** Work inward: $\log u=-e^{-x}$, so $-\log u=e^{-x}>0$ and $\log(-\log u)=-x$. Apply $Q(u)=-\log(-\log u)$ to each of $N$ open uniforms. A quick check is $Q(e^{-1})=0$. Drawing $Y\sim\operatorname{Exp}(1)$ and returning $-\log Y$ is also valid, but if the exam asks for inversion, show the uniform formula.

#### W1.5 — Estimate the Gumbel mean and prove its exact value (25/26 Q1g–h)

Differentiate $\Gamma(z)=\int_0^\infty y^{z-1}e^{-y}dy$ at $z=1$. Near zero, $|\log y|y^{-\delta}$ is integrable for $\delta<1$; at infinity the exponential dominates. Therefore $\Gamma'(1)=\int_0^\infty\log(y)e^{-y}dy=-\mathbb E[X]$. The hinted route is $\mathbb E[e^{itX}]=\mathbb E[Y^{-it}]=\Gamma(1-it)$, then differentiate at zero. The mean is the Euler–Mascheroni constant, about $0.57721566$. The same integrability argument with $\log^2$ gives finite variance, so the CLT interval in T3 applies. A single simulated interval need not contain the exact mean.

**Show the chain rule and confidence interval.** For $X=-\log Y$, the characteristic function is $\Gamma(1-it)$ because the exponential density contributes $e^{-y}$ and $e^{itX}=y^{-it}$. The two derivative calculations give $\varphi_X'(0)=-i\Gamma'(1)=i\mathbb E[X]$; divide by $i$, not by $-i$. For the simulation, compute $\bar X$ and $s^2=\sum_j(X_j-\bar X)^2/(N-1)$, then report both endpoints $\bar X\pm1.96s/\sqrt N$. The interval quantifies uncertainty about the **mean**, so use the standard error $s/\sqrt N$, not the sample standard deviation $s$. For a check, multiplying the sample size by four should roughly halve the width when $s$ is stable.

1. **(g) Compute the interval from one run.** Generate one sample of size $N\ge2$; use it for both $\bar X$ and $s$. For an arithmetic check, if $N=10^4$, $\bar X=0.60$, and $s=1.30$, then the standard error is $0.013$, the margin is $1.96(0.013)=0.02548$, and the interval is $[0.57452,0.62548]$. The target $0.5772$ is for comparison only, not an input to either endpoint.
2. **(h) Show the differentiation step.** For fixed $y>0$, the derivative of $e^{-it\log y}$ at zero is $-i\log y$. The difference quotient is bounded by $|\log y|$ using $|e^{iv}-1|\le|v|$ for real $v$. Since this bound is integrable against $e^{-y}dy$, dominated convergence allows differentiation inside the integral. Write both sides of the chain-rule equality above and conclude $\mathbb E[X]=-\Gamma'(1)$.

#### W1.6 — Python implementations for logistic and Gumbel

```python
import numpy as np

rng = np.random.default_rng(2026)


def open_uniform(n):
    u = rng.random(n)
    zeros = u == 0
    while zeros.any():
        u[zeros] = rng.random(zeros.sum())
        zeros = u == 0
    return u


def logistic_density(x):
    tail = np.exp(-np.abs(x))
    return tail / (1 + tail)**2


def Logistic(n):
    u = open_uniform(n)
    return (np.log(u) - np.log1p(-u)).reshape(n, 1)


def cauchy_density(x):
    return 1 / (np.pi * (1 + x*x))


def normal_density(x):
    return np.exp(-x*x/2) / np.sqrt(2*np.pi)


def cauchy_rejection(n, target, envelope):
    result = np.empty(n)
    filled = 0
    while filled < n:
        m = n - filled
        proposal = rng.standard_t(1, size=m)
        accept = rng.random(m) * envelope * cauchy_density(proposal) < target(proposal)
        draws = proposal[accept]
        result[filled:filled + draws.size] = draws
        filled += draws.size
    return result


def LogisticAR(n):
    return cauchy_rejection(n, logistic_density, np.pi).reshape(n, 1)


def Gumbel(n):
    return -np.log(-np.log(open_uniform(n)))


def GumbelE(n):
    if n < 2:
        raise ValueError("At least two draws are needed to estimate the variance")
    x = Gumbel(n)
    mean = x.mean()
    half_width = 1.96 * x.std(ddof=1) / np.sqrt(n)
    interval = (mean - half_width, mean + half_width)
    print(f"Mean: {mean:.6f}; asymptotic 95% CI: {interval}")
    return mean, interval
```

### W2. Simulate a bivariate Gaussian three ways

**Recognize the task.** Separate generating independent standard normals from imposing the requested mean and covariance. Rejection, Box–Muller, and Marsaglia solve the first problem. The same affine transform solves the second. Do not correlate the uniforms or use the same scalar normal twice to manufacture a covariance.

#### W2.1 — Check covariance candidates (HS24 Q1a)

HS24's A has diagonal entries $1,2$ and determinant $2$; B has diagonal entries $3,2$ and determinant $5$; both are positive definite. C has a negative first diagonal entry ($-3$), so $e_1^\top \Sigma_C e_1<0$. A diagonal entry represents a variance, so this single direction is enough to reject C. For a valid covariance, the determinant is $ac-b^2$, not $ac-b$; a negative covariance $b$ is allowed if $|b|\le\sqrt{ac}$.

#### W2.2 — Construct the Gaussian transform (HS24 Q1b; 25/26 Q1a)

**Covariance checklist.** Test symmetry and positive semidefiniteness: for $\Sigma=\begin{pmatrix}a&b\\b&c\end{pmatrix}$ check $a,c\ge0$ and $ac-b^2\ge0$. Necessity follows because $v^\top\Sigma v=\operatorname{Var}(v^\top X)\ge0$. For $a>0$, sufficiency follows by completing the square: $v^\top\Sigma v=a(v_1+bv_2/a)^2+(c-b^2/a)v_2^2$. If $a=0$, the determinant condition forces $b=0$; no division by zero is needed. Zero determinant means a valid but singular covariance, not a valid ordinary two-dimensional density. In the 25/26 example the actual draws are $X_1=2+2Z_1$ and $X_2=Z_1+Z_2$, giving variances $4,2$ and covariance $2$ from their shared $Z_1$. For the HS24 rejection parameters, the factor is $\begin{pmatrix}\sqrt3&0\\-1/\sqrt3&\sqrt{2/3}\end{pmatrix}$: the shared normal contributes covariance $-1$.

1. **Match the mean.** For $X=AZ+v$ and $Z\sim N(0,I_2)$, $\mathbb E X=A\mathbb E Z+v=v$. Hence choose $v=\mu$.
2. **Match the covariance.** Center $X$ to get $AZ$, so $\mathbb E[(AZ)(AZ)^\top]=AI_2A^\top=AA^\top$. A deterministic affine transform of a Gaussian is Gaussian, so matching these parameters is enough. For $A=\begin{pmatrix}p&0\\q&r\end{pmatrix}$, the three equations are $p^2=a$, $pq=b$, $q^2+r^2=c$. Solve in that order: $p=\sqrt a$, $q=b/p$, $r=\sqrt{c-q^2}$ for $a>0$. For 25/26 this yields $p=2$, $q=1$, $r=1$; if $a=0$, use $\operatorname{diag}(0,\sqrt c)$.

#### W2.3 — Standard-normal rejection and bivariate implementation (HS24 Q1c–d)

**(c) Prove the envelope.** The ratio $\phi(x)/g(x)=\sqrt{\pi/2}(1+x^2)e^{-x^2/2}$. For $x\ge0$ the derivative of the nonconstant factor is $x(1-x^2)e^{-x^2/2}$; symmetry gives the maxima at $\pm1$. The maximum $2e^{-1/2}\sqrt{\pi/2}=\sqrt{2\pi/e}\approx1.52<3$. Use the requested $C=3$. The exam's phrase “Cauchy target” conflicts with its ratio and its requested output: normal is the target, Cauchy the proposal.

**(d) Implement and check.** Generate $2N$ independent accepted scalar normals, arrange them as $N$ columns of length two, then apply $AZ+\mu$ to those columns. Test at $\mu=(1,1)^\top$, covariance entries $(3,-1,1)$, $N=2\cdot10^5$. In addition to the density plot, check that the two sample variances are near $3$ and $1$, and the off-diagonal entry is near $-1$: a transposed factor can retain the correct shape but give the wrong covariance.

The ratio is increasing for $0<x<1$ and decreasing for $x>1$, so the derivative sign and symmetry prove a global maximum. With $C=3$ expect $3$ trials on average per scalar normal, or $6N$ for $N$ pairs. A proposal creates one scalar candidate here; do not treat one acceptance as a pair.

#### W2.4 — Box–Muller and the nonstandard Gaussian wrapper (HS24 Q1e; 25/26 Q1b–c)

1. Generate independent pairs $(U_1,U_2)$, with $U_1>0$ for the logarithm. Compute $R=\sqrt{-2\log U_1}$ and $\Theta=2\pi U_2$, then store $(R\cos\Theta,R\sin\Theta)$ in one column. For instance, $U_1=e^{-1/2}$ and $U_2=1/4$ give $R=1$, $\Theta=\pi/2$, and $Z=(0,1)^\top$.
2. Return the $2\times N$ standard-normal array from `NormalBM(N)`. For the separate 25/26 `Normal(N)` task, apply W2.2's factor and add the mean to each column. Use shape `(2, 1)` for the shift in Python; the example column above becomes $(2,1)^\top$ under the 25/26 transform.

**Why Box–Muller gives independent normals.** The joint Cartesian density of two independent standard normals is $(2\pi)^{-1}e^{-(x^2+y^2)/2}$. Write $x=r\cos\theta$, $y=r\sin\theta$ and multiply by the polar Jacobian $r$. The joint density becomes $(2\pi)^{-1}\cdot r e^{-r^2/2}$ for $r>0$, $0\le\theta<2\pi$. The factorization makes radius and angle independent; integrating the radial density gives $F_R(r)=1-e^{-r^2/2}$. Its inverse uses $1-U$, which has the same law as $U$, yielding $R=\sqrt{-2\log U}$. The inverse coordinate map recovers the original joint density, which is why the output coordinates are independent even though they share the same computed radius.

#### W2.5 — Marsaglia polar: pseudocode and expected cost (HS24 Q1f)

1. Draw two independent uniforms and map them to $V_j=2U_j-1$. Compute $S=V_1^2+V_2^2$.
2. If $S=0$ or $S\ge1$, discard **both** values and return to step 1. Otherwise output $(V_1,V_2)\sqrt{-2\log S/S}$. Repeat until there are $N$ pairs.
3. A square proposal lands in the disk with probability $\pi/4$. The waiting time to each accepted pair has mean $4/\pi$ proposals, and each proposal costs two uniforms, so $10^6$ pairs cost $8\cdot10^6/\pi\approx2.5465\cdot10^6$ uniforms on average. Do not count $10^6$ pairs as $10^6$ scalar normals.

**Why Marsaglia works and how to compare costs.** Given acceptance, the point is uniform in the unit disk. For $0\le s\le1$, the probability its squared radius is at most $s$ is the area ratio $\pi(\sqrt s)^2/\pi=s$. Rotational symmetry makes the angle uniform and independent of $S$. The scaling changes radius $\sqrt S$ to $\sqrt{-2\log S}$ while preserving the angle, so it implements Box–Muller without trigonometric calls. Box–Muller always consumes two uniforms per pair; Marsaglia consumes $2/(\pi/4)$ on average. Reject $S=0$ before dividing by $S$. Check output orientation with the exam signature; for `(2, n)` use column pairs and compute covariance across columns (`np.cov(samples)`).

#### W2.6 — Python implementations for Gaussian simulation

```python
def covariance_factor(a, b, c):
    if a < 0 or c < 0 or a*c < b*b:
        raise ValueError("Covariance must be positive semidefinite")
    if a == 0:
        return np.diag([0.0, np.sqrt(c)])
    p = np.sqrt(a)
    return np.array([[p, 0.0], [b/p, np.sqrt((a*c - b*b)/a)]])


def NormalBM(n):
    radius = np.sqrt(-2 * np.log(open_uniform(n)))
    angle = 2*np.pi*rng.random(n)
    return np.vstack((radius*np.cos(angle), radius*np.sin(angle)))


def Normal(n):
    return covariance_factor(4, 2, 2) @ NormalBM(n) + np.array([[2], [0]])


def NormalAR(mu1, mu2, a, b, c, n):
    a_factor = covariance_factor(a, b, c)
    z = cauchy_rejection(2*n, normal_density, 3).reshape(2, n)
    return a_factor @ z + np.array([[mu1], [mu2]])


def NormalPolar(n):
    pairs = np.empty((2, n))
    filled = 0
    while filled < n:
        v = rng.uniform(-1, 1, size=(2, n - filled))
        s = (v*v).sum(axis=0)
        keep = (s > 0) & (s < 1)
        disk = v[:, keep] * np.sqrt(-2*np.log(s[keep])/s[keep])
        pairs[:, filled:filled + disk.shape[1]] = disk
        filled += disk.shape[1]
    return pairs
```

### W3. Monte Carlo with a singular integrand; rectangle quadrature; area hits

**Recognize the task.** Monte Carlo turns an integral into a mean; a rectangle rule approximates it by one value per cell. On a domain $D$ of finite positive volume, $U\sim\operatorname{Unif}(D)$ gives $\int_D f=|D|\mathbb E[f(U)]$. Here $|D|=1$, which is why a plain average works. For Monte Carlo, check integrability of $f$ for the mean and of $f^2$ for the MSE. For a rectangle rule, check variation *within* cells; the existence of an integral alone does not imply first-order quadrature. Split off any singularity or jump before estimating errors.

#### W3.1 — Prove the MSE identity and consistency (HS23 Q2a–b)

**Write the moment proof, not just the rate.** Put $Y_j=f(U_j)$, $Z_j=Y_j-I$. Linearity gives $\mathbb E\hat I_N=I$, and if $Y_j\in L^2$, then

$$
\mathbb E[(\hat I_N-I)^2]
=\frac{1}{N^2}\left(N\mathbb E Z_1^2+2\sum_{i<j}\mathbb E Z_i\,\mathbb E Z_j\right)
=\frac{\int_0^1 f^2-I^2}{N}.
$$

For **(a)**, identify where independence is used: for $i\ne j$, $\mathbb E[Z_iZ_j]=\mathbb E Z_i\mathbb E Z_j=0$. Identical distribution is used separately to make the $N$ diagonal terms equal. For **(b)**, fix any $\varepsilon>0$ and apply Markov to the squared error: $\mathbb P(|\hat I_N-I|>\varepsilon)\le\operatorname{Var}(Y_1)/(N\varepsilon^2)\to0$. Then answer the necessity question separately: with only $\mathbb E|Y_1|<\infty$, the i.i.d. strong law still gives almost-sure convergence, which implies convergence in probability. That proof does not give a finite MSE.

#### W3.2 — Determine when the $1/N$ MSE bound holds (HS23 Q2c)

1. **Sufficiency:** if $\int_0^1|f|^2<\infty$, W3.1 gives the bound with $c=\operatorname{Var}(f(U))$, or any strictly larger constant if $c>0$ is required.
2. **Necessity:** if the bound holds for every $N$, substitute $N=1$, so $\mathbb E[(f(U)-I)^2]<\infty$. Now $|f(U)|^2\le2|f(U)-I|^2+2I^2$, by $(a+b)^2\le2a^2+2b^2$. Since the question assumes finite $I$, taking expectations proves $\int_0^1|f|^2<\infty$.

#### W3.3 — Compare two singular integrands and build an RMSE plot (HS23 Q2d)

1. **Calculate the targets and moments.** Integrate from $\delta$ to $1$ and let $\delta\downarrow0$: $\int_\delta^1 x^{-ap}dx=(1-\delta^{1-ap})/(1-ap)$ if $ap\ne1$, and $-\log\delta$ at $ap=1$. Thus the $p$th moment is finite precisely when $ap<1$. For $a=2/5$, $I=5/3$, the second moment is $5$, and the variance is $5-(5/3)^2=20/9$. For $a=4/5$, $I=5$ but $2a>1$, so the second moment is infinite.
2. **Interpret the difference.** In the second case, $U^{-a}>y$ is the event $U<y^{-1/a}$ for $y\ge1$, so rare uniforms near zero cause very large draws. Since $\hat I_N\ge Y_1/N$ for nonnegative observations, averaging a finite number of draws still gives an infinite second moment and hence infinite MSE. The strong law nevertheless applies in both cases.

For each repetition generate $10^5$ uniforms once; cumulative sums at indices $9,19,\ldots,99999$ give all estimates after division by $10,20,\ldots,10^5$. Accumulate squared errors across the $10^3$ independent runs **before** taking the square root. Prefix reuse couples estimates at different $N$, not repetitions. It is unnecessary to regenerate draws for each $N$.

Use the exact $I$ in every squared error. The empirical calculation is $\widehat{\mathrm{RMSE}}(N)=\sqrt{R^{-1}\sum_{r=1}^R(\hat I_N^{(r)}-I)^2}$; it is not $|R^{-1}\sum_r\hat I_N^{(r)}-I|$ and not the mean absolute error. A finite plot for $a=4/5$ comes from finitely many finite draws and does not contradict infinite population RMSE.

#### W3.4 — Test radial integrability and calculate a reference integral (HS24 Q2a)

Write $f_s(x,y)=(x^2+y^2)^{s/2}=r^s$. Outside a quarter disk near the origin the integrand is bounded. Within it, the $p$th-power integral is a positive constant times $\int_0^\delta r^{sp+1}dr$, finite iff $sp>-2$, or $s>-2/p$. At $sp=-2$ it diverges logarithmically. A reference value for quadrature follows by splitting the unit square at its diagonal, setting $y=xt$ on the half $0\le y\le x\le1$, and integrating $x$ first:

$$
I_s=2\int_0^1\int_0^1 x^{s+1}(1+t^2)^{s/2}\,dt\,dx
=\frac{2}{s+2}\int_0^1(1+t^2)^{s/2}dt.
$$

The polar area element supplies the extra factor $r$: for a quarter disk, the angle integral gives $\pi/2$. This is why the power threshold is $sp>-2$, not $sp>-1$. Use polar coordinates only near zero for the integrability test; the square is **not** a quarter disk and its outer radial bound depends on the angle. For the exact-reference reduction above, $dy=x\,dt$ supplies a different Jacobian; forgetting it changes $2/(s+2)$ to the wrong factor. In both derivations, changing the integrand at the single point $(0,0)$ leaves the integral unchanged; do not evaluate a negative power at that point in the rectangle rule.

#### W3.5 — Implement radial right rectangles and derive their rates (HS24 Q2b)

Let $h=1/n$. Sample the upper-right point $(ih,jh)$ of every cell, sum the values, and multiply by $h^2$. Because the grid is uniform this is the mean of the $n^2$ values. For a hand check at $n=2$, the four radii are $1/\sqrt2,\sqrt5/2,\sqrt5/2,\sqrt2$, so the quadrature gives $[(1/\sqrt2)^s+2(\sqrt5/2)^s+(\sqrt2)^s]/4$. This tests both the endpoint convention and the area factor. The two negative powers decrease in each coordinate, so the right rule underestimates cell by cell.

**Show the split explicitly.** On the first cell, substituting $(x,y)=h(u,v)$ makes the error $h^{s+2}[I_s-(\sqrt2)^s]$, strictly positive for $-2<s<0$. Farther out, $|\nabla r^s|=|s|r^{s-1}$, so the mean-value bound gives cell oscillation at most $C h r^{s-1}$. Multiply by area $h^2$, sum where radii are comparable within each cell, then use polar area to obtain $Ch\int_{ch}^{\sqrt2}r^sdr$. The integral is bounded for $s=-1/2$ and grows like $h^{-1/2}$ for $s=-3/2$. For the first-order lower bound, choose cells in an interior square such as $[1/4,3/4]^2$: there $-\partial_x f_s$ is bounded below by a positive constant, so each cell contributes at least a constant times $\int_{\rm cell}(x_{\rm right}-x)\,dx\,dy=h^3/2$. There are order $h^{-2}$ such cells. Monotonicity ensures the errors do not cancel. This step distinguishes an upper bound from a matching order.

For the exam, run $n=64,128,256,512$, with a separate log–log plot for each $s$. Report the positive exponents $\rho_{-1/2}\approx1$ and $\rho_{-3/2}\approx1/2$ from the **negative** slopes against $n$. The theoretical difference is that the gradient singularity is integrable in the first case, whereas the first few cells already contribute order $h^{1/2}$ in the second. At the transition $s=-1$ the upper bound has a logarithm; neither exam asks you to fit that case.

#### W3.6 — Radial Monte Carlo: prove MSE and check the weaker condition (HS24 Q2c–d)

1. **(c) Connect samples to the integral.** For independent uniforms $U,V$, the joint density equals one on the square, so $\mathbb E[f_s(U,V)]=I_s$. Because $f_s^2=f_{2s}$, the second moment is $I_{2s}$ when $s>-1$. W3.1 then gives MSE $(I_{2s}-I_s^2)/n$, and dividing that by $\varepsilon^2$ gives the Chebyshev bound.
2. **(d) Explain why $s>-1$ is not necessary.** The strong law needs $s>-2$ for a finite absolute mean, not $s>-1$. At $s=-3/2$ the MSE is infinite for every finite sample size by the same positivity argument as W3.3, yet the estimator converges almost surely and in probability. For $s\le-2$, there is no finite integral $I_s$ to estimate with this argument.

#### W3.7 — Run and compare the radial Monte Carlo experiments (HS24 Q2e)

For $s=-1/2$ the second moment is $I_{-1}$; for $s=-3/2$ the second moment would be $I_{-3}=\infty$. Since the observations are nonnegative, the argument from the 1D example also gives infinite MSE at every finite sample size in the latter case. Plot each repetition's estimate against the sample-size exponent and draw a horizontal line at $I_s$; do not average the five traces if the exercise asks to show repetition-to-repetition variability. Use independent rows of draws for the five repetitions; reusing prefixes *within* each row is fine unless the template explicitly asks for independent samples at each size.

**Explain the simulated behavior.** For small $\delta$ the chance of drawing within distance $\delta$ of the origin is $\pi\delta^2/4$. At distance $r=0.01$, the stronger singularity contributes $r^{-3/2}=1000$, while the weaker one contributes only $r^{-1/2}=10$. This is why the stronger case is usually more erratic. Report what the five runs show; five traces do not establish an exact stochastic rate.

#### W3.8 — Find the exact union area (25/26 Q2a)

**Geometry recipe.** Write both inequalities inside the unit square: $(x-1/2)^2+y^2\le1/4$ and $x^2+(y-1/2)^2\le1/4$. On both circles the equalities reduce to $x^2+y^2=x=y$, giving the chord endpoints. From either center, the two endpoint radius vectors are perpendicular. Use sector minus triangle, $r^2(\theta-\sin\theta)/2$, for **one** segment, then double to get the overlap. Since the first disk has $x\ge0$ and the second has $y\ge0$, their full lens lives in the first quadrant and neither upper edge of the square clips it. The union must be bigger than one half disk and smaller than the sum of two half disks; $\pi/8+1/4\approx0.6427$ passes that check.

Numerically, one segment is $\pi/16-1/8$, the lens is $\pi/8-1/4$, and each clipped half disk has area $\pi/8$. Inclusion–exclusion subtracts the lens once: $I=2(\pi/8)-(\pi/8-1/4)=\pi/8+1/4$.

#### W3.9 — Approximate the union with rectangles (25/26 Q2b)

Count right-endpoint grid points satisfying either disk inequality, then divide by $n^2$. As a hand check, at $n=2$ only $(1/2,1/2)$ is a hit, giving $R_2=1/4$; it belongs to both disks but is counted once. Cells that never meet the boundary have a constant indicator, so their contribution is exact. To bound the remaining count, divide each arc into pieces of length at most $h$; each piece has diameter at most $h$ and meets only a bounded number of cells. Thus $O(1/h)$ cells can each contribute at most $h^2$, giving error $O(h)$. Actual slopes from four grids can fluctuate due to alignment and cancellation. With $K=n^2$ evaluations, $O(n^{-1})$ is $O(K^{-1/2})$, not $O(K^{-1})$.

#### W3.10 — Approximate the union with Bernoulli Monte Carlo (25/26 Q2c–e)

1. **(c) Prove unbiasedness.** For one uniform square draw the hit variable $Y$ is one with probability $I$ (area divided by one) and zero otherwise. Thus $\mathbb E Y=I$ and $\mathbb E\hat I_n=I$.
2. **(d) Compute MSE and prove consistency.** Since $Y^2=Y$, $\operatorname{Var}(Y)=I-I^2$. The total $H$ of independent hits is binomial with parameters $n,I$; equivalently, the sample mean has MSE $I(1-I)/n$ and Chebyshev gives convergence in probability. Here $I(1-I)=3/16+\pi/16-\pi^2/64\approx0.2296$, so an approximate sampling RMSE at $n=10^4$ is $0.00479$.
3. **(e) Implement and plot.** Use `A | B` and count each overlapping point once. For $i=2,\ldots,7$, take $n=10^i$ and plot five estimates against $i$ with a horizontal reference line at $I$. Keep the estimate itself on the vertical axis, not its logarithm or its error.

#### W3.11 — Python implementations for the integration exercises

```python
from scipy.integrate import quad


def MonteCarloError(max_n, repetitions, a, stride=10):
    sizes = np.arange(stride, max_n + 1, stride)
    squared = np.zeros(sizes.size)
    exact = 1 / (1 - a)
    for _ in range(repetitions):
        estimates = np.cumsum(open_uniform(max_n)**(-a))[sizes - 1] / sizes
        squared += (estimates - exact)**2
    return sizes, np.sqrt(squared / repetitions)


def radial(x, y, s):
    r = np.hypot(x, y)
    return np.power(r, s, out=np.zeros_like(r), where=r > 0)


def union(x, y):
    return ((x - 0.5)**2 + y*y <= 0.25) | (x*x + (y - 0.5)**2 <= 0.25)


def rect2d(n, f):
    grid = np.arange(1, n + 1) / n
    return f(grid[:, None], grid[None, :]).mean()


def radial_exact(s):
    area, _ = quad(lambda t: (1 + t*t)**(s/2), 0, 1)
    return 2*area / (s + 2)


def MonteCarlo(n, f, batch=200_000):
    total = 0.0
    for start in range(0, n, batch):
        x, y = rng.random((2, min(batch, n - start)))
        total += f(x, y).sum(dtype=np.float64)
    return total / n


def mc_prefixes(sizes, f, runs=5, batch=200_000):
    estimates = np.empty((runs, len(sizes)))
    for row in estimates:
        start = 0
        total = 0.0
        for i, n in enumerate(sizes):
            for offset in range(start, n, batch):
                x, y = rng.random((2, min(batch, n - offset)))
                total += f(x, y).sum(dtype=np.float64)
            row[i] = total / n
            start = n
    return estimates
```

In a specific exam template, use `rec2d(n,s) = rect2d(n, lambda x,y: radial(x,y,s))` for HS24 or `rec2d(n) = rect2d(n, union)` for 25/26. The analogous wrapper gives `MonteCarlo(n,s)` or `MonteCarlo(n)` with the required signature. `mc_prefixes` uses five independent runs, each coupled across sample sizes. If the template requires independent draws at **every** $n$ as well, call `MonteCarlo` separately for every point instead.

### W4. Verify exact SDEs and run a coupled strong Euler experiment

**Recognize the task.** A well-posedness question asks which theorem applies; an exact-solution question asks for an Itô verification; an order question asks how a specified error changes with the step size. Answer these separately: the existence of an exact solution does not by itself justify an Euler error rate.

#### W4.1 — State the global theorem and get pathwise Hölder regularity (HS23 Q3a)

1. **List the assumptions.** Fix $T$, check measurability and an $\mathcal F_0$-measurable initial condition with the required moment, then verify spatial global Lipschitz and linear-growth bounds uniformly over $t\in[0,T]$. If the coefficient values at $x=0$ are uniformly bounded, $|f(t,x)|\le|f(t,0)|+L|x|$ supplies the linear-growth bound.
2. **State the meaning of uniqueness.** Two solutions on the same stochastic basis, with the same initial condition and Brownian motion, coincide at **all** times on one probability-one event. This is not just equality in law at individual times.
3. **Get the pathwise exponent.** Start from $\|X_t-X_s\|_p\le C|t-s|^{1/2}$. Raise to the $p$th power to obtain an increment bound with time exponent $p/2=1+(p/2-1)$. Kolmogorov divides the excess exponent $p/2-1$ by $p$; for example, $p=8$ gives every $\gamma<3/8$. To obtain all $\gamma<1/2$ even when the original initial condition has only the course-required moment, localize it as in T4. The endpoint $\gamma=1/2$ is not guaranteed: take $X=W$.

#### W4.2 — Distinguish local uniqueness from global existence (HS23 Q3b; 25/26 Q3a)

1. **HS23:** on $|x|\le R$, the derivative of the drift is $2x$, giving Lipschitz constant $2R$. The derivative of $x+t-1$ is $1$, so the diffusion is globally spatially Lipschitz and has uniform linear growth on $[0,T]$. The drift does not: at $t=0$, the ratio $(1+x^2)/(1+|x|)$ diverges.
2. **25/26:** the derivatives are $3x^2$ and $e^{x+t}$, giving compact bounds $3R^2$ and $e^{R+T}$. Both derivatives are unbounded globally, and both coefficients fail the linear growth test as $x\to+\infty$ at fixed $t$.
3. **Conclude exactly what was proved.** Local spatial Lipschitzness gives pathwise uniqueness while the solutions exist. A way to see why is to stop two solutions on exit from the same bounded interval and use the Lipschitz bound there to identify them up to that exit; then increase the interval. This gives at most one global solution, not a proof of global existence. Do not argue that the failure of a sufficient theorem proves either explosion or nonuniqueness.

#### W4.3 — Derive and verify Black–Scholes/GBM (HS23 Q3c)

**Black–Scholes.** Drift and diffusion are linear. To verify $S_t=s_0\exp((\mu-\sigma^2/2)t+\sigma W_t)$ directly, apply Itô to $G(t,w)=s_0\exp((\mu-\sigma^2/2)t+\sigma w)$. The time derivative and half of the second $w$-derivative sum to $\mu G$; the first $w$-derivative is $\sigma G$. Also $G(0,0)=s_0$. Alternatively, for $s_0>0$, apply Itô to $\log S_t$ on its positive region and use the explicit candidate and uniqueness to justify positivity globally.

When verifying a candidate $G(t,W_t)$, list $G_t,G_w,G_{ww}$, then identify the $dt$ and $dW_t$ coefficients separately and check the initial value. Here the drift multiplier is $(\mu-\sigma^2/2)+\sigma^2/2=\mu$. Omitting the exponential's $-\sigma^2/2$ produces the wrong drift even though the diffusion still looks correct. Uniqueness then identifies the candidate with the solution, not just with some process having the right terminal law.

To **find** the exponential, you can start from $S_t=s_0e^{ct+\sigma W_t}$ with an unknown deterministic coefficient $c$. Itô produces drift $(c+\sigma^2/2)S_t$, so the equation forces $c=\mu-\sigma^2/2$. The resulting candidate is positive for $s_0>0$, avoiding any circular appeal to positivity before verifying a solution.

#### W4.4 — Prove global well-posedness for the sinh SDE (HS24 Q3a; 25/26 Q3b)

Check $\mu'(x)=\alpha^2/2$ and $\sigma'(x)=\alpha x/\sqrt{1+x^2}$. Since $|x|\le\sqrt{1+x^2}$, the diffusion derivative is bounded by $|\alpha|$. Both Lipschitz bounds are global, and $\mu(0)=0$, $\sigma(0)=\alpha$ give linear growth. The coefficients are continuous and time independent, and the deterministic initial condition has all moments, so the global theorem applies. When $\alpha=0$ the equation simply gives $X_t=X_0$; the theorem does not require nonzero noise.

#### W4.5 — Verify and discover the sinh solution (HS24 Q3b; 25/26 Q3c)

For $G(w)=\sinh(\alpha w)$, calculate $G'(w)=\alpha\cosh(\alpha w)$ and $G''(w)=\alpha^2\sinh(\alpha w)$. There is no explicit time dependence. Itô gives

$$
dX_t=\tfrac12\alpha^2\sinh(\alpha W_t)dt+\alpha\cosh(\alpha W_t)dW_t.
$$

Since $\cosh$ is positive and $\cosh^2=1+\sinh^2$, this is the required equation with $X_0=0$. The proof also works for negative $\alpha$ and $\alpha=0$. If asked for a deterministic $x_0\ne0$, use $\sinh(\operatorname{arsinh}x_0+\alpha W_t)$.

**Reverse the calculation to discover the solution.** A transform $F$ with $F'(x)\sigma(x)$ constant can turn the state-dependent diffusion into additive noise. For this model $F(x)=\operatorname{arsinh}x$ gives $F'(x)=1/\sqrt{1+x^2}$ and $F''(x)=-x/(1+x^2)^{3/2}$. The transformed drift cancels:

$$
F'(x)\frac{\alpha^2 x}{2}+\frac12 F''(x)\alpha^2(1+x^2)=0.
$$

Thus $F(X_t)=F(x_0)+\alpha W_t$, and applying $\sinh$ recovers the candidate. This is a way to find it when the question does not provide the formula.

#### W4.6 — Run the coupled strong error experiment (HS23 Q3d; HS24 Q3c; 25/26 Q3d)

1. **Set model and grids.** Use $T=1$, $M=10^5$, and $N=10,20,40,80,160$. For HS23 set $(s_0,\mu,\sigma)=(1,0.5,0.75)$; for HS24 and 25/26 set $(x_0,\alpha)=(0,0.5)$.
2. **Generate and couple the increments.** Draw $160$ independent increments per path with standard deviation $\sqrt{1/160}$. For step count $N$, aggregate blocks of size $160/N$ before stepping. Different paths are independent, but the five approximations of each path reuse the same increments.
3. **Calculate the exact and approximate terminals.** Evaluate the exact solution with the same $W_T$ for every level on that path. Restart Euler at $x_0$ (or $s_0$) for each level; advance using its own increments and step size, not the fine-grid update applied repeatedly.
4. **Summarize.** Average absolute terminal differences over the $M$ paths, once for each level, for the five-entry error vector. Fit $\log(\text{error})$ against $\log h$ and report the positive slope against $h$. The course bounds this terminal $L^1$ error by $O(h^{1/2})$ via the $L^2$ bound; no path-supremum logarithm is needed. With batching, sum the absolute errors across batches before dividing by the total $M$.

**Reproduce the algorithm on paper.** For each path and each $N$, let $q=160/N$ and set $\Delta W_k^{(N)}=\sum_{j=kq}^{(k+1)q-1}\Delta W^{(160)}_j$ for $k=0,\ldots,N-1$. These sums are independent within a grid because their blocks are disjoint; their variance is $q/160=1/N$. For example, on the $N=40$ grid each increment sums four fine increments. Then initialize $Y_0=x_0$ and apply the update

$$
Y_{k+1}=Y_k+h\mu(t_k,Y_k)+\sigma(t_k,Y_k)\Delta W_k^{(N)},\qquad h=1/N.
$$

Both coefficients use the **old** state. For GBM this update can be written $Y_{k+1}=Y_k(1+\mu h+\sigma\Delta W_k^{(N)})$. For the sinh example it is $Y_{k+1}=(1+\alpha^2h/2)Y_k+\alpha\sqrt{1+Y_k^2}\Delta W_k^{(N)}$. After the last step compute $|Y_N-X_T(W_T)|$ path by path. If the exact comparator used an independent $W_T$, the two outputs might have nearly the same law but remain far apart: that is not a strong error experiment. If instead asked for grid-maximum error, compare at all matching times before averaging, not just at $T$. If no exact solution is given, a much finer *coupled* approximation can be a numerical reference, but its own error must be acknowledged.

**Toy coupling check.** With four fine increments $(0.10,-0.04,0.03,-0.02)$ on $[0,1]$, the two coarse increments are $(0.06,0.01)$ and $W_T=0.07$ on both grids. In the GBM example, the first coarse update is $1[1+0.5(0.5)+0.75(0.06)]=1.295$. The second is $1.295[1+0.5(0.5)+0.75(0.01)]$, and the comparator is $\exp(0.5-0.75^2/2+0.75(0.07))$. Take the difference in absolute value *before* adding it to the running sum for the two-step grid.

#### W4.7 — Python implementations for the strong error experiments

```python
def em_strong(drift, diffusion, x0, exact_terminal, paths=100_000, batch=4_000):
    counts = 10 * 2**np.arange(5)
    steps = 1 / counts
    finest = counts[-1]
    errors = np.zeros(len(counts))
    for start in range(0, paths, batch):
        m = min(batch, paths - start)
        fine = rng.normal(scale=np.sqrt(1 / finest), size=(m, finest))
        exact = exact_terminal(fine.sum(axis=1))
        for j, (n, h) in enumerate(zip(counts, steps)):
            increments = fine.reshape(m, n, finest // n).sum(axis=2)
            y = np.full(m, x0, dtype=float)
            for dw in increments.T:
                y += h*drift(y) + diffusion(y)*dw
            errors[j] += np.abs(y - exact).sum()
    return steps, errors / paths


def gbm_error(paths=100_000):
    mu, sigma = 0.5, 0.75
    return em_strong(lambda x: mu*x, lambda x: sigma*x, 1,
                     lambda w: np.exp(mu - sigma*sigma/2 + sigma*w), paths)


def sinh_error(paths=100_000):
    alpha = 0.5
    return em_strong(lambda x: alpha*alpha*x/2,
                     lambda x: alpha*np.sqrt(1 + x*x), 0,
                     lambda w: np.sinh(alpha*w), paths)
```

### W5. When explicit Euler fails: the cubic drift

**Recognize the task.** This exercise tests three logically separate claims: whether the exact SDE explodes, whether explicit Euler's moments converge, and how to change the numerical scheme. Failure of global Lipschitzness alone proves none of these. The cubic drift points inward for large $|x|$, which stabilizes the continuous solution, but an explicit step can overshoot to a larger magnitude on the other side.

#### W5.1 — Check the exact solution before diagnosing Euler (HS24 Q3d; 25/26 Q3e)

For $dX_t=(X_t-X_t^3)dt+\alpha\sqrt{1+X_t^2}dW_t$, $\alpha\ne0$, the exact solution is not the problem. Its coefficients are locally Lipschitz, and for $V(x)=1+x^2$,

$$
LV(x)=2x^2-2x^4+\alpha^2(1+x^2)\le C V(x).
$$

Apply Itô to $V$ stopped at the first exit of $[-R,R]$, then Gronwall. The exit probability by $T$ is at most $C_T/(1+R^2)$ for a fixed initial value, so the exact solution does not explode. The analogous calculation with $V_p(x)=(1+x^2)^{p/2}$ gives finite moments: the highest-order drift contribution is negative and the diffusion contributions have at most the growth of $V_p$.

**Lyapunov recipe.** For $L=\mu\partial_x+\tfrac12\sigma^2\partial_{xx}$, compute $V'=2x$ and $V''=2$. The negative $-2x^4$ can be dropped in an upper bound, giving $LV\le(2+\alpha^2)V$. With $\tau_R=\inf\{t:|X_t|\ge R\}$, the stopped stochastic integral has mean zero and

$$
\mathbb E V(X_{t\wedge\tau_R})\le V(x_0)+(2+\alpha^2)\int_0^t\mathbb E V(X_{s\wedge\tau_R})\,ds.
$$

Gronwall bounds the left side independently of $R$; on $\{\tau_R\le T\}$ the stopped value at $T$ has $V=1+R^2$, giving the exit bound. Let $R\to\infty$ to rule out finite-time explosion. This is the extra argument that the standard local theorem does not supply.

For $p\ge2$, $V_p'\mu=p(1+x^2)^{p/2-1}(x^2-x^4)\le pV_p$. For the diffusion term, $V_p''=p(1+x^2)^{p/2-1}+p(p-2)x^2(1+x^2)^{p/2-2}$; multiplying by $\sigma^2/2=\alpha^2(1+x^2)/2$ gives at most $\alpha^2p(p-1)V_p/2$. Thus the stopped Gronwall argument also bounds $\mathbb E V_p(X_T)$ after taking the limit by Fatou. For smaller positive moments use the second-moment bound. On the exam this is supporting reasoning, not a substitute for stating what fails for Euler.

#### W5.2 — Show why explicit Euler's moments fail (HS24 Q3d; 25/26 Q3e)

But the explicit update is $Y_{k+1}=Y_k+h(Y_k-Y_k^3)+\alpha\sqrt{1+Y_k^2}\Delta W_k$. If a rare large increment makes $hY_k^2$ sufficiently large, the $-hY_k^3$ term can jump past zero and make the next magnitude even larger. The diffusion is nonzero everywhere and the drift meets the superlinear growth condition in the [course's Euler-moment divergence theorem](wiki/public/notes/20-numerical-solution-sde.mdx#9.2). Rare paths can dominate moments even if individual coupled paths converge almost surely as the mesh is refined.

**Apply the divergence theorem, not just the intuition.** For $|x|\ge\sqrt2$, $|x-x^3|\ge |x|^3/2$, so the theorem's lower bound $|\mu(x)|+|\sigma(x)|\ge\varepsilon |x|^{1+\varepsilon}$ holds with $\varepsilon=1/2$ for $|x|\ge2$. Also $\sigma(x_0)\ne0$ for deterministic $x_0$, and the bounded exact moments were proved separately. The overshoot is already visible without the noise term: the drift-only update multiplies $y$ by $1+h-hy^2$, which is less than $-1$ when $hy^2>2+h$. For a moment-divergence question, cite the theorem; the overshoot calculation alone does not quantify how often these paths occur. If $\mathbb E|Y_N|^p\to\infty$ for $p\ge1$ but $\|X_T\|_p<\infty$, then $\|Y_N-X_T\|_p\ge\|Y_N\|_p-\|X_T\|_p\to\infty$. A simulation with only typical paths can miss the rare events driving this divergence.

#### W5.3 — Write a stable replacement update (HS24 Q3d; 25/26 Q3e)

Two remedies to write in an exam:

1. **Drift-implicit Euler:** solve $(1-h)y+h y^3=Y_k+\alpha\sqrt{1+Y_k^2}\Delta W_k$ for $y=Y_{k+1}$. For $0<h<1$ the left side is strictly increasing, onto $\mathbb R$, and has a unique root. Check $h<1$ here because the drift is $x-x^3$, not just $-x^3$.
2. **Tamed Euler:** for example, damp the drift step to $h\mu(Y_k)/(1+h|\mu(Y_k)|)$ and leave diffusion explicit. Alternatively, name the course's **increment-tamed** variant, which forms the whole explicit increment $D=h\mu(Y_k)+\sigma(Y_k)\Delta W_k$ and uses $D/\max(1,h|D|)$. Both formulas are explicit as written. Cite the theorem appropriate to the chosen scheme if asked to claim a convergence rate.

For the implicit version, write the scalar equation before explaining how to solve it; $(1-h)+3hy^2>0$ for $0<h<1$, so a bracket and bisection suffice. For drift taming, the modified drift increment has magnitude at most one, and for fixed $Y_k$ it differs from the ordinary drift increment by $O(h^2)$ as $h\to0$. Taming the whole increment is not the same formula as taming the drift alone. State which coefficients use $Y_k$ and which use $Y_{k+1}$; that is what distinguishes explicit from implicit here.

**Compare one drift step.** With $h=0.1$, $Y_k=10$, and a noise increment set to zero for illustration, ordinary Euler gives $10+0.1(10-1000)=-89$. Drift taming instead gives $10-99/(1+99)=9.01$. The implicit step solves $0.9y+0.1y^3=10$; the left side at $y=4$ is $10$, so $Y_{k+1}=4$. This check illustrates the overshoot and the meaning of the two update formulas; it does not prove a convergence rate.

### W6. Ornstein–Uhlenbeck: verify the solution, identify its equilibrium, prove convergence

**Recognize the task.** OU is a linear mean-reverting SDE. Solve it with a deterministic integrating factor, then write the solution as a decaying initial term plus independent Gaussian noise. If the initial law is arbitrary, the sum is not generally Gaussian at a finite time. Characteristic functions handle both the finite-time identification and the long-time limit without assuming that $Z$ is Gaussian or has finite moments for the distributional argument.

#### W6.1 — Solve and verify OU with an integrating factor (HS23 Q4a)

For $dX_t=-aX_tdt+b\,dW_t$, $a,b>0$, multiply by $e^{at}$. The deterministic product rule gives $d(e^{at}X_t)=b e^{at}dW_t$, so

$$
X_t=e^{-at}Z+b\int_0^t e^{-a(t-s)}dW_s.
$$

Conversely, the product rule on this expression gives the required drift, noise, and initial value. Take $Z$ as the adapted initial datum (in $\mathcal F_0$ for this formulation) independent of $W$. The global uniqueness theorem applies on each finite interval; taking the intersection of the probability-one events for integer time horizons proves uniqueness on the half-line.

The factor has derivative $ae^{at}$, so the two drift terms cancel in $d(e^{at}X_t)=ae^{at}X_tdt+e^{at}dX_t$; there is no quadratic covariation with a deterministic finite-variation factor. Integrate to get $e^{at}X_t=Z+b\int_0^t e^{as}dW_s$, then multiply through by $e^{-at}$. To verify the result, use this product form with a fixed integrand $e^{as}$ rather than differentiating an integral with a $t$-dependent kernel without explanation.

Explicitly, if $M_t=Z+b\int_0^t e^{as}dW_s$, then $d(e^{-at}M_t)=-ae^{-at}M_tdt+e^{-at}b e^{at}dW_t=-aX_tdt+b\,dW_t$. At $t=0$ the integral vanishes and $X_0=Z$.

#### W6.2 — Recover the initial law from equilibrium at one positive time (HS23 Q4b)

The stochastic term is independent of $Z$ and is centered normal with variance $v(1-e^{-2at})$, where $v=b^2/(2a)$, by Itô isometry and Gaussianity. Therefore

$$
\varphi_{X_t}(u)=\varphi_Z(e^{-at}u)\exp\{-v(1-e^{-2at})u^2/2\}.
$$

To obtain the variance, compute $b^2\int_0^t e^{-2a(t-s)}ds=b^2(1-e^{-2at})/(2a)$. A deterministic-integrand Itô integral is Gaussian because it is an $L^2$ limit of Gaussian sums of Brownian increments; the variances of the sums converge to the isometry expression. For the characteristic function, expand $e^{iuX_t}$ as the product of the exponential of the initial term and that of the noise term. Independence factors the expectations, and scaling $Z$ changes the **argument** from $u$ to $e^{-at}u$.

If $X_{t'}\sim N(0,v)$ at any $t'>0$, divide by the nonzero Gaussian factor to get $\varphi_Z(e^{-at'}u)=\exp(-v e^{-2at'}u^2/2)$. Since $e^{-at'}u$ ranges over all reals, $Z\sim N(0,v)$. Substitution verifies the same marginal law at every $t\ge0$. Knowing only the first two moments at one time would **not** imply this result.

**Stationarity recipe.** When the question gives the equilibrium law at just one finite time, put $w=e^{-at'}u$ after dividing the characteristic functions. This yields $\varphi_Z(w)=e^{-vw^2/2}$ for every $w$, and uniqueness of characteristic functions identifies $Z$. For the converse, the initial Gaussian contributes variance $e^{-2at}v$ and the noise contributes $(1-e^{-2at})v$, so their sum has variance $v$ at every time. If asked about the stationary *process* rather than only stationary marginals, use the time-homogeneous transition and the invariant initial law: shifting all observation times leaves the initial marginal and each transition over the same time gap unchanged.

The cancellation to show on paper is $e^{-vu^2/2}/e^{-v(1-e^{-2at'})u^2/2}=e^{-ve^{-2at'}u^2/2}$. Division is legal because the denominator is strictly positive. The finite-time assumption matters: at infinite time the initial factor disappears, so the limiting Gaussian law cannot tell you what $Z$ was.

#### W6.3 — Prove convergence in distribution from arbitrary initial data (HS23 Q4c)

For arbitrary such $Z$ and $t_n\to\infty$, $\varphi_Z(e^{-at_n}u)\to\varphi_Z(0)=1$ by continuity and the Gaussian factor tends to $e^{-vu^2/2}$. Lévy's continuity theorem gives $X_{t_n}\Rightarrow N(0,v)$. This is a statement about the law, not almost-sure convergence of trajectories. If asked how to simulate a transition exactly, use $X_{t+h}=e^{-ah}X_t+\sqrt{v(1-e^{-2ah})}\,G$ with a fresh standard normal $G$ independent of $\mathcal F_t$.

**Limit recipe.** Fix $u$ first. Then $e^{-at_n}u\to0$, so $e^{i e^{-at_n}uZ}\to1$ and its absolute value is one; dominated convergence justifies the first factor tending to one even without $\mathbb E|Z|<\infty$. The other factor has $1-e^{-2at_n}\to1$. The resulting function $e^{-vu^2/2}$ is continuous at zero and is the characteristic function of $N(0,v)$, so Lévy gives convergence in distribution. Do not argue the noise term itself converges almost surely just because its variance converges. For the transition formula the new noise integrates only over $(t,t+h]$, which is why it is independent of the past and why a new $G$ is needed on each step.

As a check, for deterministic $Z=z$, $X_t\sim N(e^{-at}z,v(1-e^{-2at}))$ for $t>0$. The mean tends to zero and the variance to $v$, consistent with the characteristic-function limit. Do not use this Gaussian-at-each-time shortcut for arbitrary $Z$.

### W7. European call: separate weak bias and sampling noise

**Recognize the task.** A payoff question asks for an expectation, not closeness of paired trajectories. There are two knobs: $h$ controls discretization, and $M$ controls Monte Carlo noise. Sending $M\to\infty$ with $h$ fixed estimates the discretized expectation $I_h$ more accurately; it does not remove $I_h-I$.

#### W7.1 — Derive the two terms in the error (HS23 Q3e, first prompt)

Let $\phi(x)=(x-K)^+$, $I=\mathbb E[\phi(S_T)]$, and run independent approximations $Y_T^{h,j}$. The estimator is unbiased for $I_h=\mathbb E\phi(Y_T^h)$, **not** generally for $I$. The exact MSE is the T6 identity. Uniformly bounded second moments follow here directly: for the GBM Euler factor $1+\mu h+\sigma\sqrt h Z$, its second moment is $(1+\mu h)^2+\sigma^2h=1+O(h)$. The product of $T/h$ factors therefore has bounded second moment on refinement. The call payoff grows at most linearly.

**Derive and balance.** Write $\hat I-I=(\hat I-I_h)+(I_h-I)$, square, and take expectations. The cross term vanishes because $\mathbb E[\hat I-I_h]=0$. The sampling term is the variance of one payoff divided by $M$ since paths are independent. For the variance bound, for small $h$ choose $C$ with $\mathbb E[(1+\mu h+\sigma\sqrt h Z)^2]\le1+Ch$. Then $\mathbb E[(Y_T^h)^2]\le s_0^2(1+Ch)^{T/h}\le s_0^2e^{CT}$, and $\phi(x)\le|x|+|K|$. If $|I_h-I|=O(h^r)$, match $h^{2r}$ to $1/M$ in the **MSE**, or $h^r$ to $1/\sqrt M$ in the **RMSE**. Both give $M\asymp h^{-2r}$ for the usual nondegenerate variance scale. For an RMSE target $\varepsilon$, the corresponding scales are $h\asymp\varepsilon^{1/r}$, $M\asymp\varepsilon^{-2}$ and total Euler work $M T/h\asymp\varepsilon^{-2-1/r}$ for fixed $T$.

#### W7.2 — Choose $M$ for a given mesh and state the rate assumption (HS23 Q3e, second and third prompts)

| Bias bound used | RMSE upper bound | Balanced $M$ | Scale at $h=2^{-10}$ |
| --- | --- | --- | --- |
| First-order weak bound, when justified for the payoff (the usual one-level Euler balance) | $O(h+M^{-1/2})$ | $h^{-2}$ | $2^{20}=1{,}048{,}576$ |
| Bound directly justified by the course strong rate and this payoff | $O(h^{1/2}+M^{-1/2})$ | $h^{-1}$ | $2^{10}=1{,}024$ |

**How to present the answer.** Start with the exact identity, then state the weak-rate assumption behind the first line. The smooth-payoff Monte Carlo Euler theorem in §13.3 does not directly apply at the strike. Without invoking a separate weak-error result that covers the call, the second line is a rigorous bound: the call is 1-Lipschitz, so $|I-I_h|\le\mathbb E|S_T-Y_T^h|=O(h^{1/2})$. This is a guaranteed bound, **not** a claim that the actual bias has order exactly $1/2$. The constants and the strike affect the exact allocation, so the numbers in the table are scales, not prescribed minima.

For the Lipschitz proof, the map $x\mapsto(x-K)^+$ is constant below $K$ and has slope one above $K$; between points straddling $K$, the payoff difference is no larger than their distance. Taking the absolute value **outside** the expectation of the payoff difference gives the weak bias; moving it inside just bounds that bias. In the table the weak order $r=1$ gives $h^2=2^{-20}$ for squared bias, whereas the strong-rate-derived bound with $r=1/2$ gives $h=2^{-10}$ for squared bias. Balancing either with $1/M$ produces the corresponding sample size.

To adjust a balanced allocation when you refine: halving $h$ requires roughly four times as many draws if $r=1$, or twice as many draws for the $r=1/2$ bound. Halving $h$ also doubles the cost per Euler path, so the work increases by about eight or four, respectively. This is why reducing the mesh bias and the sampling error at the same time is expensive.

#### W7.3 — Propose a cheaper estimator (HS23 Q3e, fourth prompt)

**Lower-cost alternatives.** For a model without a closed-form terminal law, suggest MLMC and explain the coupling of adjacent levels (T6). For this specific GBM model, exact terminal sampling is simpler still: draw one $Z\sim N(0,1)$ per path, set $S_T=s_0\exp((\mu-\sigma^2/2)T+\sigma\sqrt T Z)$, and average the payoffs. This removes time-discretization bias and reduces the cost per draw to a constant. The expectation is undiscounted as asked; discount only if the question explicitly asks for a time-zero price under the pricing measure.

To describe MLMC, write $P_0+\sum_{\ell=1}^L(P_\ell-P_{\ell-1})$ at the expectation level, where $P_\ell$ is the payoff on level $\ell$. Within a pair, construct the coarse increments by summing fine increments as in W4 so that the payoffs are close and the variance of their difference is small. Use independent pairs across repetitions and, in the standard estimator, independent sample sets across levels. Explain what is and is not removed: the telescope still targets $\mathbb E P_L$, while exact terminal sampling targets $I$ directly.

### W8. Short theory answers: precision matters

#### W8.1 — Generalized inverse continuity (HS24 Q4a)

1. Define $Q(u)=\inf\{x:F(x)\ge u\}$ and let $u_k\uparrow u$. Monotonicity gives $Q(u_k)\le Q(u)$ for every $k$.
2. For any $x<Q(u)$ we have $F(x)<u$. Eventually $u_k>F(x)$, which implies $Q(u_k)>x$. The limit is therefore at least every $x<Q(u)$ and at most $Q(u)$, proving left-continuity.
3. To test right-continuity, take probability $1/2$ at each of $0$ and $1$. Then $Q(1/2)=0$ but $Q(u)=1$ just to the right. State the lower-inverse convention; the CDF's own right-continuity does not carry over to this inverse.

#### W8.2 — Define the Hölder class (HS24 Q4b)

Check that derivatives through order three are continuous and that $|f'''(x)-f'''(y)|\le C|x-y|^{1/2}$ with one $C$ for all $x,y\in[0,1]$. Equivalently, the supremum of their difference quotient with denominator $|x-y|^{1/2}$ is finite. The exponent applies to $f'''$, not $f$. For $f(x)=x^{7/2}$, $f'''(x)=(105/8)\sqrt x$. If $x\ge y\ge0$, then $(\sqrt x-\sqrt y)^2\le(\sqrt x-\sqrt y)(\sqrt x+\sqrt y)=x-y$. This proves the Hölder bound even though a bounded fourth derivative is unavailable.

#### W8.3 — Brownian continuity as an $L^2$ statement (HS24 Q4c)

Assume $t\ge s$ without loss of generality, and write the squared Euclidean norm as the sum of the squared coordinate increments. Each increment has mean zero and variance $t-s$, so $\mathbb E\|W_t-W_s\|^2=\sum_{j=1}^d\mathbb E[(W_t^j-W_s^j)^2]=d(t-s)$. Taking the square root gives $\|W_t-W_s\|_{L^2}=\sqrt{d|t-s|}\to0$ as $t\to s$. No mixed terms appear because of the squared Euclidean norm. Pathwise continuity is a different claim.

#### W8.4 — State Milstein's generic weak order (HS24 Q4d)

The generic weak order is one: under the relevant regularity assumptions, $|\mathbb E\phi(X_T)-\mathbb E\phi(Y_T)|\le C_\phi h$. This differs from $\|X_T-Y_T\|_p\le Ch$ for scalar-noise strong order one. To see why weak order is not generally two, take $dX_t=X_tdt$ with zero diffusion, $X_0=1$, and $\phi(x)=x$. Milstein reduces to Euler and $Y_T=(1+h)^{T/h}$. Taking logs gives $(T/h)\log(1+h)=T-Th/2+O(h^2)$; exponentiating gives $Y_T=e^T(1-Th/2+O(h^2))$. Since $X_T=e^T$, the leading expectation error is proportional to $h$.

#### W8.5 — Match the three convergence definitions (HS24 Q4e)

Set $D_n=Y_T^n-X_T$. **B** says the errors tend to zero on a single probability-one event (almost sure); **C** says their $p$th moments tend to zero (strong $L^p$). Convergence in probability means $\mathbb P(|D_n|\ge\varepsilon)\to0$ for **every** $\varepsilon>0$, equivalently $\mathbb P(|D_n|<\varepsilon)\to1$. Using $>$ instead of $\ge$ in the tail definition is equivalent: for instance, $\{|D_n|\ge\varepsilon\}\subseteq\{|D_n|>\varepsilon/2\}$.

**A** uses a **limsup** instead of the full limit. Take deterministic errors $D_{2k}=0$, $D_{2k+1}=1$. For $\varepsilon=1/2$ the small-error probabilities alternate between one and zero, so their limsup is one but their limit does not exist. For every other $\varepsilon>0$ there is still an even subsequence with probability one, so A holds. Thus none of the listed options is literally equivalent to convergence in probability. To justify the usual implications, apply Markov to $|D_n|^p$ for strong $L^p$, or dominated convergence to $\mathbf 1_{\{|D_n|>\varepsilon\}}$ for almost sure convergence.

#### W8.6 — Choose the correct interpolated error rate (HS24 Q4f)

Locate the supremum before choosing a rate. For linear interpolation $\bar Y^n$, $\|\sup_{t\le T}|X_t-\bar Y_t^n|\|_p\le C\sqrt{(1+\log n)/n}$. First find the worst error on each path, then take its $L^p$ norm. In contrast, $\sup_{t\le T}\|X_t-\bar Y_t^n\|_p$ takes the norm first and has the $n^{-1/2}$ bound under the course assumptions, as does the fixed terminal-time norm. A typical interpolation fluctuation is of order $\sqrt h$, but the maximum across $n$ intervals can be of order $\sqrt{h\log n}$. The logarithm does not belong in W4.6's terminal experiment.

#### W8.7 — Derive and implement scalar Milstein (HS24 Q4g)

On $[t,t+h]$, Itô gives $d(W_s-W_t)^2=2(W_s-W_t)dW_s+ds$. Integrating from $t$ to $t+h$ gives $(\Delta W)^2=2\int_t^{t+h}(W_s-W_t)dW_s+h$. The one repeated-noise integral is therefore computable from the same $\Delta W$ already used by Euler:

$$
Y_{k+1}=Y_k+h\mu(Y_k)+\sigma(Y_k)\Delta W_k
+\tfrac12\sigma(Y_k)\sigma'(Y_k)((\Delta W_k)^2-h).
$$

All coefficients and derivatives are evaluated at the old state. With suitable regularity, the grid strong order is one; the repeated-noise term vanishes for additive noise ($\sigma'=0$). Do not draw another Gaussian for $(\Delta W_k)^2-h$. With multiple noise drivers, mixed stochastic integrals may be needed; the scalar identity does not evaluate them.

For GBM, $\sigma(x)=\sigma x$ and $\partial_x(\sigma x)=\sigma$, so the extra term is $\tfrac12\sigma^2Y_k[(\Delta W_k)^2-h]$. With $\Delta W_k=\sqrt h Z_k$, write the bracket as $h(Z_k^2-1)$; it has mean zero since $\mathbb E[Z_k^2]=1$. That centering is a quick check on the missing-$h$ error.

#### W8.8 — Name and explain a weak order-two scheme (HS24 Q4h; 25/26 Q3f)

Name Milstein–Talay, the second-order weak stochastic Taylor scheme. The goal is to match the coefficients through $h^2$ in the exact one-step expectation $P_h\phi=\phi+hL\phi+\tfrac12h^2L^2\phi+O(h^3)$, with $L=\mu\partial_x+\tfrac12\sigma^2\partial_{xx}$. First write $P_h\phi=\phi+\int_0^h P_s(L\phi)ds$ by Itô in expectation; then apply the same equality to $L\phi$ inside the integral. The resulting double integral over $0\le u\le s\le h$ gives the coefficient $h^2/2$ multiplying $L^2\phi$. For time-dependent coefficients include $\partial_t$ in the generator on $(t,x)$. Under the smoothness and stability hypotheses of the course's [weak order-two scheme](wiki/public/notes/20-numerical-solution-sde.mdx#12.4), local weak error $O(h^3)$ accumulates over $T/h$ steps to global weak error $O(h^2)$; the telescoping comparison uses the remaining-time conditional expectation as the test function at each step.

For an explicit formula in the scalar time-homogeneous case, evaluate all coefficients at $Y_k$ and add the following terms to the ordinary scalar Milstein update:

$$
(L\mu)\,h^2/2+\sigma\mu'\,I_{1,0}+(L\sigma)\,I_{0,1}.
$$

Here $I_{1,0}=\int_t^{t+h}(W_s-W_t)ds$ and $I_{0,1}=\int_t^{t+h}(s-t)dW_s$. To sample them, take a fresh $G\sim N(0,1)$ independent of $\Delta W$ and set $I_{1,0}=h\Delta W/2+\sqrt{h^3/12}G$, $I_{0,1}=h\Delta W/2-\sqrt{h^3/12}G$. The two integrals share the same $G$ with opposite signs: their sum must be $h\Delta W$. Indeed, $\operatorname{Var}(I_{0,1})=h^3/3$ and $\operatorname{Cov}(I_{0,1},\Delta W)=h^2/2$ by Itô isometry, so subtracting $h\Delta W/2$ leaves an independent Gaussian residual of variance $h^3/12$.

If the problem instead supplies an expansion $I_h=I+ch+O(h^2)$ with the **same** $c$ on both meshes, Richardson extrapolation gives $2I_{h/2}-I_h=I+O(h^2)$: the two first-order terms are $2c(h/2)-ch=0$. An $O(h)$ bound alone does not supply a common leading coefficient. In Monte Carlo this cancellation concerns expectations, not the sampling noise of the estimates.

### W9. Run the experiments and report the required plots

Use this block after the definitions in W1–W4. Plot the **analytic density** against a density-normalized histogram; for a bivariate Gaussian the histogram heights are densities, not raw bin counts. Fit slopes in the coordinates actually used by the error model. For a reference slope $\rho$ on a log–log plot, scale the reference line to the first observed error before comparing slopes.

#### W9.1 — Match the requested plot to the exercise

| Exercise | Horizontal axis | Vertical axis | Reference |
| --- | --- | --- | --- |
| Sampling in W1–W2 | Draw values; two coordinates for bivariate draws | Density | Analytic target density |
| Empirical RMSE in W3.3 | $N$, log scale | Empirical RMSE, log scale | $\sqrt{20/(9N)}$ for $a=2/5$ only |
| Rectangles in W3.5 and W3.9 | $n$, log scale | $\lvert I-R_n\rvert$, log scale | Reference power on each grid sequence |
| Five Monte Carlo runs in W3.7 and W3.10 | $i=\log_{10}n$ | Five raw estimates at each $i$ | Horizontal line at the exact integral |
| Strong Euler in W4.6 | $h$, log scale | Mean absolute terminal error, log scale | Reference slope $+1/2$ |

**Set up the plots before running the simulations.** For a 1D density histogram, divide bin counts by sample size times bin width; in 2D divide by sample size times bin *area*. Overlay the target density with the actual simulation parameters. Do not overlay an ordinary 2D density for a singular Gaussian. For Monte Carlo runs in W3, use a linear estimate axis and the index $i=\log_{10}n$ on the horizontal axis. For each deterministic rectangle experiment plot absolute error versus $n$ on log–log axes; for the coupled Euler experiment plot the mean absolute terminal error versus $h$ on log–log axes. For the empirical RMSE use the same $N$ grid for the theoretical line (when it exists) and the measured points.

**Read a slope.** If $e(h)\approx C h^r$, then $\log e\approx\log C+r\log h$. Under halving of $h$, a quick two-level estimate is $r\approx \log(e(h)/e(h/2))/\log2$: an error reduction by a factor of about $\sqrt2$ suggests order $1/2$. If the axis is $n=T/h$, the slope is $-r$. A reference line through the first observed point $(x_0,e_0)$ is $e_0(x/x_0)^\rho$; this compares the slopes, not the constants. Fit only positive finite errors and explain any omitted points. If slopes vary with the range, report the range instead of claiming a better order from one pair of resolutions. Keep the seed fixed for repeatability, but do not reinitialize it inside the repetition loop.

**Hand check.** If doubling the grid from $n=64$ to $n=128$ changes the error from $0.020$ to $0.014$, the slope against $n$ is $\log(0.014/0.020)/\log(128/64)\approx-0.515$. Report the convergence exponent as $\rho\approx0.515$ in $O(n^{-\rho})$. The same data plotted against $h=1/n$ would have slope $+0.515$.

#### W9.2 — Python plot driver

```python
import matplotlib.pyplot as plt
from scipy.stats import multivariate_normal


def density_plot(samples, density, title):
    draws = np.ravel(samples)
    x = np.linspace(*np.quantile(draws, [0.001, 0.999]), 300)
    _, ax = plt.subplots()
    ax.hist(draws, bins=80, density=True, alpha=0.5)
    ax.plot(x, density(x), color="black")
    ax.set(title=title, ylabel="Density")


def gaussian_plot(samples, mean, covariance, title):
    heights, x_edges, y_edges = np.histogram2d(*samples, bins=35, density=True)
    x, y = np.meshgrid(x_edges[:-1], y_edges[:-1], indexing="ij")
    fig = plt.figure()
    ax = fig.add_subplot(projection="3d")
    ax.bar3d(x.ravel(), y.ravel(), np.zeros(x.size),
             np.repeat(np.diff(x_edges), y.shape[1]),
             np.tile(np.diff(y_edges), x.shape[0]), heights.ravel(),
             color="tab:blue", alpha=0.45)
    u, v = np.meshgrid(np.linspace(x_edges[0], x_edges[-1], 75),
                       np.linspace(y_edges[0], y_edges[-1], 75))
    expected = multivariate_normal.pdf(np.stack((u, v), axis=-1), mean, covariance)
    ax.plot_surface(u, v, expected, color="gray", alpha=0.55)
    ax.set(title=title, zlabel="Density")


def error_plot(x, error, title, x_label, power=None):
    _, ax = plt.subplots()
    ax.loglog(x, error, "o-", label="Measured error")
    if power is not None:
        ax.loglog(x, error[0]*(x/x[0])**power, "--", label=f"Slope {power:g}")
        ax.legend()
    ax.set(title=title, xlabel=x_label, ylabel="Error")
    valid = np.isfinite(error) & (error > 0)
    slope = np.polyfit(np.log(x[valid]), np.log(error[valid]), 1)[0]
    print(f"{title}: fitted slope {slope:.4f}")
    return slope


def sampling_plots():
    density_plot(Logistic(10_000), logistic_density, "Logistic inversion")
    density_plot(LogisticAR(10_000), logistic_density, "Logistic rejection")
    density_plot(Gumbel(10_000), lambda x: np.exp(-x - np.exp(-x)), "Gumbel")
    GumbelE(10_000)
    gaussian_plot(NormalBM(200_000), [0, 0], np.eye(2), "Box-Muller")
    gaussian_plot(NormalAR(1, 1, 3, -1, 1, 200_000), [1, 1],
                  [[3, -1], [-1, 1]], "Normal rejection")


def integration_plots():
    for a in (0.4, 0.8):
        sizes, values = MonteCarloError(100_000, 1_000, a)
        error_plot(sizes, values, f"Empirical RMSE: x^(-{a})", "N",
                   -0.5 if a == 0.4 else None)

    grids = 2**np.arange(6, 10)
    exponents = np.arange(2, 8)
    cases = [
        ("Radial s=-0.5", lambda x, y: radial(x, y, -0.5), radial_exact(-0.5), -1),
        ("Radial s=-1.5", lambda x, y: radial(x, y, -1.5), radial_exact(-1.5), -0.5),
        ("Union indicator", union, np.pi/8 + 0.25, -1),
    ]
    for name, f, exact, power in cases:
        errors = np.array([abs(rect2d(n, f) - exact) for n in grids])
        error_plot(grids, errors, f"Rectangle rule: {name}", "n", power)
        _, ax = plt.subplots()
        for row in mc_prefixes(10**exponents, f):
            ax.plot(exponents, row, "o-", alpha=0.65)
        ax.axhline(exact, color="black", linestyle="--")
        ax.set(title=f"Monte Carlo runs: {name}", xlabel="log10(n)", ylabel="Estimate")


def strong_plots():
    for name, experiment in (("GBM", gbm_error), ("sinh SDE", sinh_error)):
        h, errors = experiment()
        print(f"{name} mean absolute terminal errors:", errors)
        error_plot(h, errors, f"Strong L1: {name}", "h", 0.5)


sampling_plots()
integration_plots()
strong_plots()
plt.show()
```

#### W9.3 — Report results without overstating the fit

**Report template:** state the estimator, reference value, resolutions and repetition count, what appears on each axis, and the measured slope or pattern. Compare with a theorem only after checking its assumptions. For heavy-tailed experiments, distinguish the five paths or $10^3$ repetitions you observed from the population error that the theory actually controls.

**Example results from running the code above with its fixed seed** (fit against the stated axis, rounded):

| Experiment | Fitted slope | Interpretation |
| --- | ---: | --- |
| HS23 empirical RMSE, $x^{-2/5}$, against $N$ | $-0.515$ | Near the theoretical $-1/2$. |
| HS23 empirical RMSE, $x^{-4/5}$, against $N$ | $-0.256$ | Describes this run only; population RMSE is infinite. |
| HS24 rectangles, $s=-1/2$, against $n$ | $-0.964$ | Approaches the first-order estimate. |
| HS24 rectangles, $s=-3/2$, against $n$ | $-0.478$ | Approaches the half-order estimate. |
| 25/26 rectangles, union indicator, against $n$ | $-1.016$ | Consistent with the boundary-cell bound on this grid sequence. |
| HS23 strong terminal GBM error against $h$ | $+0.486$ | Near the theoretical rate $1/2$. |
| HS24 and 25/26 strong terminal sinh error against $h$ | $+0.466$ | Near $1/2$ on the five prescribed grids. |

The Gumbel experiment produced a mean of about $0.5964$ and a 95% interval of $[0.5709,0.6219]$. This run contains $-\Gamma'(1)\approx0.5772$; other valid runs may not.

## Coverage map and final revision checklist

| Paper | Parts | Where solved |
| --- | --- | --- |
| HS23 | Q1a–g | a–c: W1.1; d–f: W1.2; g: W1.3. Code: W1.6; plots: W9. |
| HS23 | Q2a–d | a–b: W3.1; c: W3.2; d: W3.3. Code: W3.11; plots: W9. |
| HS23 | Q3a–e | a: W4.1; b: W4.2; c: W4.3; d: W4.6; e: W7.1–W7.3. Code: W4.7; plots: W9. |
| HS23 | Q4a–c | a: W6.1; b: W6.2; c: W6.3. |
| HS24 | Q1a–f | a: W2.1; b: W2.2; c–d: W2.3; e: W2.4; f: W2.5. Code: W2.6; plots: W9. |
| HS24 | Q2a–e | a: W3.4; b: W3.5; c–d: W3.6; e: W3.7. Code: W3.11; plots: W9. |
| HS24 | Q3a–d | a: W4.4; b: W4.5; c: W4.6; d: W5.1–W5.3. Code: W4.7; plots: W9. |
| HS24 | Q4a–h | a: W8.1; b: W8.2; c: W8.3; d: W8.4; e: W8.5; f: W8.6; g: W8.7; h: W8.8. |
| HS25 / FS26 | Q1a–h | a: W2.2; b–c: W2.4; d–f: W1.4; g–h: W1.5. Code: W1.6 and W2.6; plots: W9. |
| HS25 / FS26 | Q2a–e | a: W3.8; b: W3.9; c–e: W3.10. Code: W3.11; plots: W9. |
| HS25 / FS26 | Q3a–f | a: W4.2; b: W4.4; c: W4.5; d: W4.6; e: W5.1–W5.3; f: W8.8. Code: W4.7; plots: W9. |

**Practice order:** (1) redo the coupled Euler experiment without looking at W4; (2) reproduce the MSE and moment-threshold proofs on paper; (3) implement logistic, Gumbel, and three normal samplers; (4) reproduce the radial and indicator convergence plots; (5) solve the OU characteristic-function problem and the call bias–variance exercise; (6) give all eight W8 answers aloud without notes. For the coding exercises, check random-array shapes, independently repeated paths, the use of the same Brownian input within each comparison, and the sign of the fitted slope.
