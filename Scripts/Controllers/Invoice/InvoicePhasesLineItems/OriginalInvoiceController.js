lssMvcApp.controllerProvider.register("OriginalInvoiceCtrl", ['$scope', '$controller', '$parse', '$http', 'commonLssService', function ($scope, $controller, $parse, $http, commonLssService) {
    updateTokens();
    $scope.$on("fieldSettingsLoaded", function (e, labels) {
        commonLssService.setTitle("Original Invoice");
        //if (localStorageService.get("HomeViewInv") == "HomeViewInv")
        //    $scope.classTitle = "pageTitleReports";
        //else
        //    $scope.classTitle = "popup-pageTitle";

        $scope.Labels = commonLssService.getCurrentLabels();

        var profileData = localStorageService.get("userProfileData");
        var _envId = profileData.EnvId;
        var _employeeId = profileData.EmployeeId;
        $scope.TitleDescription = $scope.Labels.InvoiceDescription + ": ";
        $scope.InvoiceIds = localStorageService.get("selectedinvoices");
        $scope.isTextSelected = false;

        $scope.GetInvoiceDetails = function () {
            $http({
                method: 'GET',
                cache: false,
                url: GetOriginalInvoiceDetailsAPI,
                params: {
                    envId: _envId,
                    empNo: _employeeId,
                    invoiceIds: $scope.InvoiceIds
                }
            }).success(function (data) {
                $("#editor").kendoEditor();
                var editor = $("#editor").data("kendoEditor");
                $('.k-editor-toolbar').hide();
                editor.value(data);
                $(editor.body).attr('contenteditable', false);
            }).error(function (data) {

            });
        }

        function onSelect(e) {
            var editor = $("#editor").data("kendoEditor");
            var obj = editor.getRange();
            if (obj.toString() !== "") {
                $scope.isTextSelected = true;
                $("#btnCopy").css("opacity", "1");
            }
            else{
                $scope.isTextSelected = false;
                $("#btnCopy").css("opacity", "0.5");
            }

            if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                $scope.$apply();
            }
        }

        $("#editor").kendoEditor({
            resizable: {
                content: false
            },
            select: onSelect
        });

        $scope.GetInvoiceDetails();

        $scope.CopyText = function () {
            var success = document.execCommand('copy');
        }

        $scope.CloseWindow = function () {
            $(".vwpanel").removeClass("slideInLeft").addClass("slideOutLeft");
        }
    });
}]);