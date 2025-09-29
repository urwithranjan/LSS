var navigateSlider;
lssMvcApp.controllerProvider.register("LetterFormatCtrl", ['$scope', 'commonLssService', '$timeout', '$route', '$templateCache', function ($scope, commonLssService, $timeout, $route, $templateCache) {
    updateTokens();

    commonLssService.setTitle("Letter Format");

    $scope.Labels = commonLssService.getCurrentLabels();

    $scope.$on("$locationChangeStart", function (event) {
        if (typeof ($scope.frmLetterFormat) != 'undefined')
            confirmLeavePage(event, $scope.frmLetterFormat.$dirty, commonLssService.getTarget())
    });

    $scope.letter = [{ Name: "Approval Phrase", Text: $scope.Labels.LetFormatApprPhr },
                      { Name: "External Addresses", Text: $scope.Labels.LetFormatExtAdd  },
                      { Name: "Invoice Recap Format", Text: $scope.Labels.LetFormatInvRecap},
                     { Name: "Matter Manager Assignment Letter", Text: $scope.Labels.LetFormatMMAssign },
                     { Name: "Matter Assignment Popup Format", Text: $scope.Labels.LetFormatMMAssignAccDecl },
                     { Name: "Notification Letter Format", Text: $scope.Labels.LetFormatNotLetter},
                     { Name: "Reconsideration Recap Format", Text: $scope.Labels.LetFormatReconRecap},
                     { Name: "Appeal Recap Format", Text: $scope.Labels.LetFormatApplRecap },
                     { Name: "Matter Data Summary Format", Text: "Matter Data Summary Format" }
    ];

    $scope.routes = {
        'ApprovalPhrase': 'Views/Admin/LetterFormat/Partials/_ApprovalPhrase.html',
        'ExternalAddresses': 'Views/Admin/LetterFormat/Partials/_ExternalAddress.html',
        'CommonLetterFormat': 'Views/Admin/LetterFormat/Partials/_CommonLetterFormat.html',
        'AddFormat': 'Views/Admin/LetterFormat/Partials/_CommonAddLetterFormat.html',
        'EditFormat': 'Views/Admin/LetterFormat/Partials/_CommonAddLetterFormat.html',
        'EditNotificationFormat': 'Views/Admin/LetterFormat/Partials/_NotificationAddEditLetterFormat.html',
        'NotificationComment': 'Views/Admin/LetterFormat/Partials/_NotificationComment.html',
        'MatterManagerAssignmentLetter': 'Views/Admin/LetterFormat/Partials/_MatterManagerList.html',
        'MatterAssignmentPopupFormat': 'Views/Admin/LetterFormat/Partials/_MatterAssignAcceptDecline.html',
        'MatterManageList': 'Views/Admin/LetterFormat/Partials/_MatterManagerList.html',
        'assignmentLetterElement': 'Views/Admin/LetterFormat/Partials/_AssignmentLetterElements.html',
        'ViewPara': 'Views/Admin/LetterFormat/Partials/_ViewPara.html',
        'MatterDataSummaryConfig': 'Views/Admin/SystemOptions/Partials/_MatterDataSummaryConfig.html',
    }

    $scope.LetterFormat = function (LetterName,LetterText) {
        $scope.Name = LetterName;
        $scope.LText = LetterText;
     
        if (LetterName == "Invoice Recap Format" || LetterName == "Notification Letter Format" || LetterName == "Reconsideration Recap Format" || LetterName == "Appeal Recap Format" || LetterName == "Matter Data Summary Format") {
            if (LetterName == "Invoice Recap Format") {
                localStorageService.add("letterType", 1);
            }
            else if (LetterName == "Notification Letter Format") {
                localStorageService.add("letterType", 3);
            }
            else if (LetterName == "Reconsideration Recap Format") {
                localStorageService.add("letterType", 2);
            }         
            else if (LetterName == "Appeal Recap Format") {
                localStorageService.add("letterType", 4);
            }
            else if (LetterName == "Matter Data Summary Format") {
                localStorageService.add("letterType", 5);
            }
            $scope.currentLetter = "CommonLetterFormat";
        }
        else {
            $scope.currentLetter = LetterName.replace(/\s/g, "");
        }
        checkSliderURLUpdate($scope.currentLetter);
        commonLssService.LetterPanelId = $scope.currentLetter;
        $timeout(function () {
            $scope.navigateToContentTemplate();
        }, 200);
        $(".vwpanel").removeClass("slideOutLeft hidden").addClass("slideInLeft");
    }

    $scope.navigateToContentTemplate = function () {
        if (commonLssService.LetterPanelId!="")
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