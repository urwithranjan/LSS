var navigateSlider;
lssMvcApp.controllerProvider.register("SystemOptionsCtrl", ['$scope', 'commonLssService', '$http', '$timeout', '$route', '$templateCache', function ($scope, commonLssService, $http, $timeout, $route, $templateCache) {
    updateTokens();

    commonLssService.setTitle("System Options");
    $scope.Labels = commonLssService.getCurrentLabels();

    $scope.$on("$locationChangeStart", function (event) {
        if (typeof ($scope.frmSystemOptions) != 'undefined')
        confirmLeavePage(event, $scope.frmSystemOptions.$dirty, commonLssService.getTarget())
    });

    var Env = localStorageService.get("userProfileData").EnvId;
    var CompanyTypeCode = localStorageService.get("userProfileData").CompanyTypeCode;
    var UserGroupCode = localStorageService.get("userProfileData").UserGroupCode;

    $scope.SystemOptions =
        [{ Name: "Attorney Rating Factor", Key: "_AttorneyRatingFactor.html", Text: $scope.Labels.SysAttrRating},
         { Name: "Attorney Rating Factor Scale", Key: "_AttorneyRatingFactorScale.html", Text: $scope.Labels.SysAttrRatingScale },
         { Name: "Division Line Of Business Maintenance", Key: "DivisionLineOfBusinessMaintenance.htm", Text: $scope.Labels.SysDivLOB },
         { Name: "Division Practice Area Maintenance", Key: "DivisionPracticeAreaMaintenance.htm", Text: $scope.Labels.SysAttrDivPrac },
         { Name: "Eval Special Factor Codes", Key: "EvalSpecialFactorCodes.htm", Text: $scope.Labels.SysEvalSpcl },
         { Name: "Event Type Maintenance", Key: "_EventTypeMaintenance.html", Text: $scope.Labels.SysEventType },
         { Name: "Insignificant Words", Key: "InsignificantWords.htm", Text: $scope.Labels.SysInsigWrd },
         { Name: "Intake Processing Options", Key: "IntakeProcessingOptions.htm", Text: $scope.Labels.SysIntakeProc },
         { Name: "Locale Maintenance", Key: "Locale.htm", Text: $scope.Labels.SysLocMaint },
        { Name: "Matter Processing Options", Key: "_MatterProcessingOption.html", Text: $scope.Labels.SysMatProc },
/* { Name: "Matter Processing Option Law Firm", Key: "_MatterProcessingOptionLawFirm.html", Text: 'Law Firm LMM Configuration' },*/
         { Name: "Parent Company Options", Key: "_ParentCompanyOptions.html", Text: $scope.Labels.SysParentComp },
         { Name: "System Processing Options", Key: "SystemProcessingOptions.htm", Text: $scope.Labels.SysSysProcOpt },
         { Name: "System Processing Parent Company Options", Key: "SystemProcessingParentCompanyOptions.htm", Text: $scope.Labels.SysSysProcParent },
         { Name: "User Group Processing Options", Key: "_UserGroupOption.html", Text: $scope.Labels.SysUserGroupProc },
         { Name: "Matter Email Options", Key: "_MatterEmailOptions.html", Text: $scope.Labels.SysMatEmail },
         { Name: "Ucode Sets", Key: "UcodeSets.htm", Text: $scope.Labels.SysUcodeSets },
         { Name: "Header Fields", Key: "HeaderFields.htm", Text: $scope.Labels.SysHeaderFields },
         { Name: "Payee Entities", Key: "_PayeeEntities.html", Text: $scope.Labels.SysPayeeEntities },
         { Name: "Filter Criteria Configuration", Key: "FilterCriteriaConfig.htm", Text: $scope.Labels.SysFilterCriteria },
         { Name: "Email Types", Key: "_EmailTypes.html", Text: $scope.Labels.SysEmailTypes },
         { Name: "Appeal Rules Management", Key: "AppealRule.htm", Text: $scope.Labels.SysApplRule },
         { Name: "Billing Cycle Rules", Key: "_BillingCycleRules.html", Text: $scope.Labels.SysBillingCycle },
         { Name: "Invoice Processing Options", Key: "InvoiceProcessingOptions.htm", Text: $scope.Labels.SysInvProcOpts },
         { Name: "Timekeeper Rate Approval Rules", Key: "_TKRateApprovalRules.htm", Text: $scope.Labels.SysTKRateAppr },
         { Name: "Banner Options", Key: "_BannerOptions.html", Text: $scope.Labels.SysBannerOpts },
         { Name: "Help Maintenance", Key: "_HelpMaintenance.html", Text: $scope.Labels.SysHelpMaint },
         { Name: "Quick Links Maintenance", Key: "_QuickLinksMaint.html", Text: $scope.Labels.QuickLinksMaint },
         { Name: "Budget Approval Maintenance", Key: "BudgetApprovalMaintenance.html", Text: $scope.Labels.BudgetAppMaint },
         { Name: "Invoice Approval Maintenance", Key: "ApprovalMaintenance.html", Text: $scope.Labels.InvAppMaint },
         { Name: "Address Verification Config", Key: "_AddressVerificationConfig.html", Text: 'Address Verification Config' },
         { Name: "Invoice Options For Closed Matters", Key: "_InvoiceOptionsForClosedMatters.htm", Text: 'Invoice Options For Closed Matters' },
         { Name: "User Security Questions", Key: "_UserSecurityQuestions.htm", Text: "User Security Questions" },
         { Name: "Automatic Initial Budget Approval", Key: "_AutomaticInitialBudgetApproval.html", Text: "Automatic Initial Budget Approval" }
        ];

  
    $scope.SysData = [];
        
    $scope.routes = {
        'AttorneyRatingFactor': 'Views/Admin/SystemOptions/Partials/_AttorneyRatingFactor.html',
        'AttorneyRatingFactorScale': 'Views/Admin/SystemOptions/Partials/_AttorneyRatingFactorScale.html',
        'DivisionLineOfBusinessMaintenance': 'Views/Admin/SystemOptions/DivisionLineOfBusinessmaintenance.htm',
        'DivisionPracticeAreaMaintenance': 'Views/Admin/SystemOptions/DivisionPracticeAreaMaintenance.htm',
        'EvalSpecialFactorCodes': 'Views/Admin/SystemOptions/EvalSpecialFactorCodes.htm',
        'EventTypeMaintenance': 'Views/Admin/SystemOptions/Partials/_EventTypeMaintenance.html',
        'InsignificantWords': 'Views/Admin/SystemOptions/Partials/InsignificantWords.htm',
        'IntakeProcessingOptions': 'Views/Admin/SystemOptions/IntakeProcessingOptions.htm',
        'SystemProcessingOptions': 'Views/Admin/SystemOptions/SystemProcessingOptions.htm',
        'UserGroupProcessingOptions': 'Views/Admin/SystemOptions/Partials/_UserGroupOption.html',
        'UcodeSets': 'Views/Admin/SystemOptions/UcodeSets.htm',
        'FilterCriteriaConfiguration': 'Views/Admin/SystemOptions/FilterCriteriaConfig.htm',
        'EmailTypes': 'Views/Admin/SystemOptions/Partials/_EmailTypes.html',
        'AppealRulesManagement': 'Views/Admin/SystemOptions/Partials/AppealRule.htm',
        'AddEvent': 'Views/Admin/SystemOptions/Partials/_AddEvent.html',
        'EventDependency': 'Views/Admin/SystemOptions/Partials/_EventTypeDependency.html',
        'MatterEmailOptions': 'Views/Admin/SystemOptions/Partials/_MatterEmailOptions.html',
        'PayeeEntities': 'Views/Admin/SystemOptions/Partials/_PayeeEntities.html',
        'ParentCompanyOptions': 'Views/Admin/SystemOptions/Partials/_ParentCompanyOptions.html',
        'MatterProcessingOptions': 'Views/Admin/SystemOptions/Partials/_MatterProcessingOption.html',
        'BillingCycleRules': 'Views/Admin/SystemOptions/Partials/_BillingCycleRules.html',
        'DocumentationProcessingOptions': 'Views/Admin/SystemOptions/DocProcessingOptions.htm',
        'HeaderFields': 'Views/Admin/SystemOptions/HeaderFields.htm',
        'UcodeSetsPhases': 'Views/Admin/SystemOptions/Partials/_UcodeSetsPhases.html',
        'UcodeSetsActivity': 'Views/Admin/SystemOptions/Partials/_UcodeSetsActivity.html',
        'UcodeSetsPhaseTask': 'Views/Admin/SystemOptions/Partials/_UcodeSetsPhaseTask.html',
        'LocaleMaintenance': 'Views/Admin/SystemOptions/Locale.htm',
        'DocPermissions': 'Views/Admin/SystemOptions/Partials/_DocPermission.html',
        'InvoiceProcessingOptions': 'Views/Admin/SystemOptions/InvoiceProcessingOptions.htm',
        'SystemProcessingParentCompanyOptions': 'Views/Admin/SystemOptions/SystemProcessingParentCompanyOptions.htm',
        'TimekeeperRateApprovalRules': 'Views/Admin/SystemOptions/Partials/_TKRateApprovalRules.html',
        'BannerOptions': 'Views/Admin/SystemOptions/Partials/_BannerOptions.html',
        'QuickLinksMaintenance': 'Views/Admin/SystemOptions/Partials/_QuickLinksMaint.html',
        'HelpMaintenance': 'Views/Admin/SystemOptions/Partials/_HelpMaintenance.html',
        'HelpMaintPermissions': 'Views/Admin/SystemOptions/Partials/_HelpMaintPermission.html',
        'EditBannerOptions': 'Views/Admin/SystemOptions/Partials/_EditBannerOptions.html',
        'BudgetApprovalMaintenance': 'Views/Admin/Budget Approval Maintenance/BudgetApprovalMaintenance.html',
        'InvoiceApprovalMaintenance': 'Views/Admin/Approval Maintenance/ApprovalMaintenance.html',
        'AddressVerificationConfig': 'Views/Admin/SystemOptions/Partials/_AddressVerificationConfig.html',
        'InvoiceOptionsForClosedMatters': 'Views/Admin/SystemOptions/Partials/_InvoiceOptionCloseMatter.htm',
/*        'MatterProcessingOptionLawFirm': 'Views/Admin/SystemOptions/Partials/_MatterProcessingOptionLawFirm.html',*/
        'UserSecurityQuestions': '/UX/Views/Admin/SystemOptions/Partials/_UserSecurityQuestions.htm',
        'AutomaticInitialBudgetApproval': 'Views/Admin/SystemOptions/Partials/_AutomaticInitialBudgetApproval.html'
    }

    $http({
        method: 'GET',
        cache: false,
        url: getSystemOptionlinks,
        params: {
            envId: Env,
            companyTypeCode: CompanyTypeCode,
            userGroupCode: UserGroupCode
        }

    }).success(function (data) {
        var flag;
        $scope.AuthorizedScreens = angular.toJson(data.Table);
        $scope.AuthorizedScreens = JSON.parse($scope.AuthorizedScreens);
        angular.forEach($scope.SystemOptions, function (value, key) {
            flag = true;
            angular.forEach($scope.AuthorizedScreens, function (Pagevalue, Pagekey) {
                if (flag) {
                    if (Pagevalue.destination_page_name.indexOf(value.Key) == 0)
                        //if (Pagevalue.destination_page_name.includes(value.Key))
                        $scope.SysData.push({ Name: value.Name, Text: value.Text });
                    else if (value.Key == null) {
                        $scope.SysData.push({ Name: value.Name, Text: value.Text });
                        flag = false;
                    }

                }


            });
        });


    }).error(function (data) {

    });


    $scope.SystemOption = function (SysName, SysText) {
        commonLssService.SysName = SysName;
        commonLssService.SysText = SysText;
        $scope.currentSysScreen = SysName.replace(/\s/g, "");

        checkSliderURLUpdate($scope.currentSysScreen);
        commonLssService.LetterPanelId = $scope.currentSysScreen;
        $timeout(function () {
            $scope.navigateToContentTemplate();
        }, 200);
        $(".vwpanel").removeClass("slideOutLeft hidden").addClass("slideInLeft");
    }

    $scope.navigateToContentTemplate = function () {
        $scope.SysName = commonLssService.SysName;
        $scope.SysText = commonLssService.SysText;
        if (commonLssService.LetterPanelId != "" && $scope.updateTime!= 'undefined')
        return $scope.routes[commonLssService.LetterPanelId] + '?updated=' + $scope.updateTime;
       
    }

    function checkSliderURLUpdate(id) {
        if (!$scope.updateTime || commonLssService.LetterPanelId === id)
            $scope.updateTime = Date.now();
    }

    $(".vwpanel").find(".vwpanel-close").on("click", function () {
        $(".vwpanel").removeClass("slideInLeft").addClass("slideOutLeft");
    });


}]);