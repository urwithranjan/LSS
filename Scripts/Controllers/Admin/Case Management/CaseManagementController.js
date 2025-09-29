
/// <reference path="D:\LSSUX\CSC.LSS.MVC\CSC.LSS.WebUI\Views/Admin/Case Management/Partials/_DataDictTableMaintenance.htm" />
/// <reference path="D:\LSSUX\CSC.LSS.MVC\CSC.LSS.WebUI\Views/Admin/Case Management/Partials/_DataDictTableMaintenance.htm" />
var navigateSlider;
lssMvcApp.controllerProvider.register("CaseManagementCtrl", ['$scope', 'commonLssService', '$timeout', '$route', '$templateCache', function ($scope, commonLssService, $timeout, $route, $templateCache) {
    updateTokens();

    commonLssService.setTitle("Case Management");
    commonLssService.updateFieldSettingsWithMatterInfo("", "");
    $scope.Labels = commonLssService.getCurrentLabels();

    $scope.showParent = true;
    $scope.PageMaint = true;
    $scope.DocMaint = true;
    $scope.MenuMaint = true;
    $scope.SuppDatamaint = true;
    $scope.DataExchange = true;
    $scope.PageFunctionPer = true;
    $scope.CacheMaint = true;
    $scope.Collapse = function (screen) {      
        if (screen == 'PageMaint')
            $scope.PageMaint = !$scope.PageMaint;
        else if (screen == 'DocMaint')
            $scope.DocMaint = !$scope.DocMaint;
        else if (screen == 'MenuMaint')
            $scope.MenuMaint = !$scope.MenuMaint;
        else if (screen == 'SuppDatamaint')
            $scope.SuppDatamaint = !$scope.SuppDatamaint;
        else if (screen == 'DataExchange')
            $scope.DataExchange = !$scope.DataExchange;
        else if (screen == 'PageFunctionPer')
            $scope.PageFunctionPer = !$scope.PageFunctionPer;
        else if (screen == 'CacheMaint')
            $scope.CacheMaint = !$scope.CacheMaint;

    }


    $scope.CasemanagementScreens = [
                {
                    key: "Page Maintenance", Value: "Page Maintenance", Text: $scope.Labels.PageMaintLbl
                },
                {
                    key: "Page Maintenance", Value: "Page Family Maintenance", Text: $scope.Labels.PageFamilyMaintLbl
                },
                {
                    key: "Page Maintenance", Value: "Page Template Maintenance", Text: $scope.Labels.PageTempMaintLbl
                },
                {
                    key: "Page Maintenance", Value: "Page Control Maintenance", Text: $scope.Labels.PageCntrlMaintLbl
                },
                {
                    key: "Page Maintenance", Value: "Page Permissions By User Group Code", Text: $scope.Labels.PagePermLbl
                },

                {
                    key: "Document Maintenance", Value: "Document Types", Text: $scope.Labels.DocTypesLbl
                },
                {
                    key: "Document Maintenance", Value: "Document Headers", Text: $scope.Labels.DocHeadLbl
                },
                {
                    key: "Document Maintenance", Value: "Default Folders", Text: $scope.Labels.DefaultFoldersLbl
                },

                {
                    key: "Menu Maintenance", Value: "Menu Maintenance", Text: $scope.Labels.MenuMaintLbl
                },
                {
                    key: "Menu Maintenance", Value: "Menu Sub Maintenance", Text: $scope.Labels.MenuSubMaintLbl
                },


                {
                    key: "Support Tables Maintenance", Value: "Support Data Maintenance", Text: $scope.Labels.SuppDataMaintLbl
                },
                {
                    key: "Support Tables Maintenance", Value: "Support Data Permission Maintenance", Text: $scope.Labels.SuppDataPermMaintLbl
                },
                {
                    key: "Support Tables Maintenance", Value: "Data Dictionary Table Maintenance", Text: $scope.Labels.DataDictTableMaintLbl
                },


                {
                    key: "Data Exchange Entities Maintenance", Value: "Data Exchange Entities Maintenance", Text: $scope.Labels.DataExchMaintLbl
                },

                {
                    key: "Page Functions and Permissions Maintenance", Value: "Page Functions and Permissions Maintenance", Text: $scope.Labels.PageFuncLbl
                },

                {
                    key: "Cache Maintenance", Value: "Cache Maintenance", Text: $scope.Labels.CacheMaintLbl
                }

    ]

        $scope.routes = {
        'PageMaintenance': 'Views/Admin/Case Management/Partials/_PageMaintenance.htm',
        'PageFamilyMaintenance': 'Views/Admin/Case Management/Partials/_PageFamilyMaintenance.htm',
        'PageTemplateMaintenance': 'Views/Admin/Case Management/Partials/_PageTemplateMaintenance.htm',
        'PageControlMaintenance': 'Views/Admin/Case Management/Partials/_PageControlMaintenance.htm',
        'PagePermissionsByUserGroupCode': 'Views/Admin/Case Management/Partials/_PagePermissionUserGrpCode.htm',
        'PageMaintenanceDetails': 'Views/Admin/Case Management/Partials/_PageMaintenanceDetails.htm',
        'PageMaintenancePermissions': 'Views/Admin/Case Management/Partials/_PageMaintenancePermissions.htm',
        'DataDictionaryTableMaintenance': 'Views/Admin/Case Management/Partials/_DataDictTableMaintenance.htm',
        'MenuMaintenance': 'Views/Admin/Case Management/Partials/_MenuMaintenance.htm',
        'MenuSubMaintenance': 'Views/Admin/Case Management/Partials/_MenuSubMaintenance.htm',
        'DataExchangeEntitiesMaintenance': 'Views/Admin/Case Management/Partials/_DataExchangeEntities.htm',
        'DefaultFolders': 'Views/Admin/Case Management/Partials/_DefaultFolders.htm',
        'SupportDataMaintenance': 'Views/Admin/Case Management/Partials/_SupportDataMaintenance.html',
        'SupportDataPermissionMaintenance': 'Views/Admin/Case Management/Partials/_SupportDataPermissionMaintenance.html',
        'DocumentHeaders': 'Views/Admin/Case Management/Partials/DocumentHeaders.html',
        'DocumentHeaderViewTemplate': 'Views/Admin/Case Management/Partials/DocumentHeaderViewTemplate.html',
        'DocumentTypes': 'Views/Admin/Case Management/Partials/_DocumentTypes.html',
        'PageTemplateRules': 'Views/Admin/Case Management/Partials/_PageTemplateRules.htm',
        'PageTemplateControlPermissionRules': 'Views/Admin/Case Management/Partials/_PageTemplateControlPermission.htm',
        'DataDictionaryColumnDetail': 'Views/Admin/Case Management/Partials/DataDictionaryColumnDetails.html',
        'PageFunctionsandPermissionsMaintenance': 'Views/Admin/Case Management/Partials/_PageFxnPermMaint.htm'
}

    $scope.CaseManagement = function (Name) {
    
        commonLssService.SysName = Name;
        $scope.currentScreen = Name.replace(/\s/g, "");
        checkSliderURLUpdate($scope.currentScreen);
        commonLssService.PanelId = $scope.currentScreen;
        $('body').scrollTop(0);
        $timeout(function () {
            $scope.showParent = false;
            $scope.navigateToContentTemplate();          
        }, 200);
        $(".vwpanel").removeClass("slideOutLeft hidden").addClass("slideInLeft");
    }


    $scope.navigateToContentTemplate = function () {
        $scope.Name = commonLssService.SysName;
        if (commonLssService.PanelId != "" && commonLssService.PanelId!= undefined)
        return $scope.routes[commonLssService.PanelId] + '?updated=' + $scope.updateTime;
    }

    function checkSliderURLUpdate(id) {
        if (!$scope.updateTime)
            $scope.updateTime = Date.now();
    }

    $(".vwpanel").find(".vwpanel-close").on("click", function () {
        $scope.showParent = true;
        $scope.$apply()
        $(".vwpanel").removeClass("slideInLeft").addClass("slideOutLeft");
    });

}]);