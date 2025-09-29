
lssMvcApp.controllerProvider.register("CompdashboardCtrl", ['$scope', '$compile', 'commonLssService', 'lssAPIFactory', '$filter', function ($scope, $compile, commonLssService, lssAPIFactory, $filter) {
    updateTokens();
    var _envid = localStorageService.get("userProfileData").EnvId;

   
    $scope.firmvisible = false;
    $scope.firmpievisible = false;
    $scope.mattervisible = false;
    $scope.officevisible = false;

    $scope.Labels = commonLssService.getCurrentLabels();
    $scope.officepievisible = false;
    $scope.changedVal = "O";
 
     $scope.DashboardGridOptions = jQuery.extend({}, commonLssService.lssGridConfig('LSS Dashboard Grid Export', 'DashboardGrid'));
     $scope.LoadDashboardGridGrid = new kendo.data.DataSource({
        type: "json",
        transport: {
            read: function (options) {
                lssAPIFactory.lssAPIConnect('GET', getDashboardAPI,
                {
                    envId: _envid,
                    widgetType: "company",
                    yearCompFin: 0,
                    firmId: 0,
                    matterId: 0,
                    divId: 0,
                    divOfficeId: 0
                })
            .success(function (result) {
                $scope.dataSourceDashboard = jQuery.extend([], result);
                $scope.result = result;
                options.success(result);
                $("#chart").kendoChart({
                    dataSource: {
                        transport: {
                            read: function (options) {
                                options.success($scope.result);
                            }
                        },
                        sort: {
                            field: "Year",
                            dir: "asc"
                        }
                    },
                    title: {
                        text: $scope.Labels.Companyfirmname
                    },
                    legend: {
                        position: "bottom"
                    },
                    seriesDefaults: {
                        type: "column"
                    },
                    series:
                    [{
                        field: "Submitted",
                        name: $scope.Labels.Submitted,
                        color: "#42f492",
                    }, {
                        field: "Reduction",
                        name: $scope.Labels.Reduction,
                        color: "#f46b42",
                    }, {
                        field: "Spent",
                        name: $scope.Labels.Spent,
                        color: "#42b3f4",
                    }],
                    categoryAxis: {

                        field: "Year",
                        labels: {
                            rotation: -90
                        }
                    },
                    valueAxis: {
                        labels: {
                            format: "{0:N0}"
                        },
                        majorUnit: 10000000
                    },
                    tooltip: {
                        visible: true,
                        template: "Submitted:#=dataItem.Submitted# <BR>Reduction:#=dataItem.Reduction# <BR>Spent:#=dataItem.Spent# <BR>No of Matters:#=dataItem.Matters#"
                    },
                    width: 200
                });


            })
            .error(function (result) {
                alert(result);
            });
       
            }
        },
        schema: {
            model: {
                fields: {
                    Year: { type: "number" },
                    Submitted: { type: "number" },
                    Reduction: { type: "number" },
                    Spent: { type: "number" },
                    Matters: { type: "number" }

                }
            }
        },
        pageSize: $scope.DashboardGridOptions.pageable.pageSize
    });
     $scope.DashboardGridOptions.dataSource = $scope.LoadDashboardGridGrid;
  //   $scope.DashboardGridOptions.groupable = false;
     $scope.DashboardGridOptions.columns = [

           { field: "Year", title: "Year", template: '<a ng-click="callfirm(#=Year#);" class="linkgrid">#=Year#</a>', width:'30%' },
           { field: "Submitted", title: $scope.Labels.Submitted , format:"{0:n0}"},
           { field: "Reduction", title: $scope.Labels.Reduction, format: "{0:n0}" },
           { field: "Spent", title: $scope.Labels.Spent, format: "{0:n0}" },
           { field: "Matters", title: $scope.Labels.Matters },
          {
              field: "Currency", title: $scope.Labels.Currency, template: '#if (Currency != -1) {# #:Currency# #} else {# USD #}#',
          },


     ];
    

     $scope.callfirm = function (year) {
         $scope.currentyear = year;
         var scrollPos = $("#officediv").offset().top;
         $(window).scrollTop(scrollPos);
         $scope.officevisible = true;
         $scope.firmvisible = false;
         $scope.mattervisible = false;
         $scope.officepievisible = false;
         if ($scope.changedVal == "O") {

             $scope.DashboardofficeGridOptions.dataSource.read();
         }
         else {
             $scope.firmpievisible = false;
             $scope.currentfirm = 0;
             $scope.currentofficeid = 0;
             $scope.officevisible = false;
             $scope.firmvisible = true;
             $scope.DashboardfirmGridOptions.dataSource.read();
             $scope.officename = "All";
             $scope.comapnyname = "All";
             
         }
         
     }
     $scope.callfirmmoffice = function (id, Companyid) {
         var finalrow;
         var selctedrow = $filter('filter')($scope.resultoffice, { 'id': id });
             finalrow = selctedrow[0]
             $scope.comapnyname = finalrow.Company;
             $scope.currentfirm = finalrow.Companyid;
             $scope.currentofficeid = finalrow.officeid;
             $scope.firmvisible = true;
             $scope.mattervisible = false;
             $scope.firmpievisible = false;
             if (finalrow.Submitted != null) {
             $scope.officename = finalrow.Company;
             $scope.officepievisible = true;
             var rowse = $filter('filter')($scope.resultoffice, { 'Companyid': Companyid });
             $scope.comapnyname = rowse[0].Company;
             $("#chartoffice").kendoChart({
             title: {
                 text: finalrow.Company
             },
             legend: {
                 position: "bottom"
             },
             seriesDefaults: {
                 labels: {
                     distance:13,
                     visible: true,
                     background: "transparent",
                     visible: true,
                     template: "#= category # - #= value #",
                     font: "9px Arial",
                    center:'0%',
                 }

             },
             series: [{
                 type: "pie",
                 data: [{
                     category: "Submitted",
                     value: finalrow.Submitted
                 }, {
                     category: "Reduction",
                     value: finalrow.Reduction
                 }, {
                     category: "Spent",
                     value: finalrow.Spent
                 }]
             }],
             tooltip: {
                 visible: true,
                 template: "#= category # - #= value #"
             }
         });
         } else {
                 $scope.officepievisible = false;
                 $scope.officename = "All";

     }
            
         // $('#firmdiv').focus();
         var scrollPos = $("#firmdiv").offset().top;
         $(window).scrollTop(scrollPos);
         $scope.firmvisible = true;
         $scope.DashboardfirmGridOptions.dataSource.read();
     }
     $scope.callfirmmmatter = function (Companyid) {
         var finalrow;
         var selctedrow = $filter('filter')($scope.resultfirm, { 'Companyid': Companyid });
         finalrow = selctedrow[0]
         $scope.currentcomp = finalrow.Companyid;
         $scope.mattervisible = true;
         if (finalrow.Submitted != null) {
             $scope.firmpievisible = true;

             $("#chartfirm").kendoChart({
                 title: {
                     text: finalrow.Company
                 },
                 legend: {
                     position: "bottom"
                 },
                 seriesDefaults: {
                     labels: {
                         distance: 13,
                         visible: true,
                         background: "transparent",
                          visible: true,
                         template: "#= category # - #= value #",
                         font: "9px Arial",
                         center: '0%'
                     }

                 },
                 series: [{
                     type: "pie",
                     data: [{
                         category: "Submitted",
                         value: finalrow.Submitted,
                         color: "#fce302"
                     }, {
                         category: "Reduction",
                         value: finalrow.Reduction,
                         color: "#3b75d3"
                     }, {
                         category: "Spent",
                         value: finalrow.Spent,
                         color: "#ea4f31"
                     }]
                 }],
                 tooltip: {
                     visible: true,
                     template: "#= category # - #= value #"
                 }
             });
         } else {
             $scope.officepievisible = false;

         }

         // $('#firmdiv').focus();
         var scrollPos = $("#matterdiv").offset().top;
         $(window).scrollTop(scrollPos);
         $scope.firmvisible = true;
         $scope.DashboardmatterGridOptions.dataSource.read();
     }


     $scope.DashboardfirmGridOptions = jQuery.extend({}, commonLssService.lssGridConfig('LSS Dashboard Grid Export', 'DashboardfirmGrid'));
     $scope.LoadfirmDashboardGridGrid = new kendo.data.DataSource({
         type: "json",
         transport: {
             read: function (options) {
                 lssAPIFactory.lssAPIConnect('GET', getDashboardAPI,
                 {
                     envId: _envid,
                     widgetType: "firm",
                     yearCompFin: $scope.currentyear,
                     firmId: 0,
                     matterId: 0,
                     divId: $scope.currentfirm,
                     divOfficeId: $scope.currentofficeid
                 })
             .success(function (result) {
                 $scope.dataSourceDashboard = jQuery.extend([], result);
                 $scope.resultfirm = result;
                 options.success(result);
             })
             .error(function (result) {
                 alert(result);
             });

             }
         },
             schema: {
            model: {
                fields: {
                    Year: { type: "number" },
                    Submitted: { type: "number" },
                    Reduction: { type: "number" },
                    Spent: { type: "number" },
                    Matters: { type: "number" }

                }
            }
        },
             pageSize: $scope.DashboardfirmGridOptions.pageable.pageSize


     });

     $scope.DashboardfirmGridOptions.dataSource = $scope.LoadfirmDashboardGridGrid;

     $scope.DashboardfirmGridOptions.columns = [

         {
             field: "Company", title: $scope.Labels.Firm, template: "<a  ng-click=\"callfirmmmatter('#= Companyid #')\" class=\"linkgrid\" >#= Company #</a>",width:'30%'
         },
        { field: "Submitted", title: $scope.Labels.Submitted, format: "{0:n0}" },
        { field: "Reduction", title: $scope.Labels.Reduction, format: "{0:n0}" },
        { field: "Spent", title: $scope.Labels.Spent, format: "{0:n0}" },
        { field: "Matters", title: $scope.Labels.Matters },
       { field: "Currency", title: $scope.Labels.Currency, template: '#if (Currency != -1) {# #:Currency# #} else {# USD #}#', },


     ];
     $scope.DashboardfirmGridOptions.autoBind = false;
    $scope.DashboardofficeGridOptions = jQuery.extend({ }, commonLssService.lssGridConfig('LSS Dashboard Grid Export', 'DashboardofficeGrid'));
     $scope.LoadofficeDashboardGridGrid = new kendo.data.DataSource({
         type: "json",
         transport: {
             read: function (options) {
                 lssAPIFactory.lssAPIConnect('GET', getDashboardAPI,
                 {
                     envId: _envid,
                     widgetType: "office",
                     yearCompFin: $scope.currentyear,
                     firmId: 0,
                     matterId: 0,
                     divId: 0,
                     divOfficeId: 0
                 })
             .success(function (result) {
                 $scope.dataSourceDashboard = jQuery.extend([], result);
                 $scope.resultoffice = result;
                 options.success(result);
             })
             .error(function (result) {
                 alert(result);
             });
             }
         },
         schema: {
             model: {
                 fields: {
                     Year: { type: "number" },
                     Submitted: { type: "number" },
                     Reduction: { type: "number" },
                     Spent: { type: "number" },
                     Matters: { type: "number" }

                 }
             }
         },
         pageSize: $scope.DashboardofficeGridOptions.pageable.pageSize
     });

     $scope.DashboardofficeGridOptions.dataSource = $scope.LoadofficeDashboardGridGrid;

     $scope.DashboardofficeGridOptions.columns = [

         {
             field: "Company", title: $scope.Labels.divoffice, template: "<a  ng-click=\"callfirmmoffice('#= id #','#= Companyid #')\" class=\"linkgrid\" >#= Company #</a>", width: '30%'
         },
        { field: "Submitted", title: $scope.Labels.Submitted, format: "{0:n0}" },
        { field: "Reduction", title: $scope.Labels.Reduction, format: "{0:n0}" },
        { field: "Spent", title: $scope.Labels.Spent, format: "{0:n0}" },
        { field: "Matters", title: $scope.Labels.Matters },
       { field: "Currency", title: $scope.Labels.Currency, template: '#if (Currency != -1) {# #:Currency# #} else {# USD #}#', },
     ];
     $scope.DashboardofficeGridOptions.autoBind = false;
  //   $scope.DashboardofficeGridOptions.groupable = false;
     $scope.DashboardofficeGridOptions.dataBound = function (e) {
         var grid = this;
         commonLssService.CheckGrid('LSS Dashboard Grid Export', 'DashboardofficeGrid');
         $(e.target).closest("tr").toggleClass("k-state-selected");
         var columns = e.sender.columns;
         var columnIndex = this.wrapper.find(".k-grid-header [data-field=" + "Company" + "]").index();
         var rows = e.sender.tbody.children();
         for (var j = 0; j < rows.length; j++) {
             var row = $(rows[j]);
             var dataItem = e.sender.dataItem(row);
             var units = dataItem.get("Submitted");
             if (units) {
                 var cell = row.children().eq(columnIndex);
                 cell.addClass('paddigleft');
             }
             else {
                 var cell = row.children().eq(columnIndex);
                 cell.addClass('color');
             }
         }


     }


     $scope.DashboardmatterGridOptions = jQuery.extend({}, commonLssService.lssGridConfig('LSS Dashboard Grid Export', 'DashboardmatterGrid'));
     $scope.LoadfirmDashboardmatterGridGrid = new kendo.data.DataSource({
         type: "json",
         transport: {
             read: function (options) {
                 lssAPIFactory.lssAPIConnect('GET', getDashboardAPI,
                 {
                     envId: _envid,
                     widgetType: "matter",
                     yearCompFin: $scope.currentyear,
                     firmId: $scope.currentcomp,
                     matterId: 0,
                     divId: $scope.currentfirm,
                     divOfficeId: 0
                 })
             .success(function (result) {
                 $scope.dataSourceDashboard = jQuery.extend([], result);
                 $scope.resultmatter = result;
                 options.success(result);
             })
             .error(function (result) {
                 alert(result);
             });

             }
         }, schema: {
             model: {
                 fields: {
                     Year: { type: "number" },
                     Submitted: { type: "number" },
                     Reduction: { type: "number" },
                     Spent: { type: "number" }
             }
             }
         },
         pageSize: $scope.DashboardmatterGridOptions.pageable.pageSize


     });

     $scope.DashboardmatterGridOptions.dataSource = $scope.LoadfirmDashboardmatterGridGrid;

     $scope.DashboardmatterGridOptions.columns = [


        { field: "mattername", title: $scope.Labels.mattername, width:'30%' },
        { field: "Submitted", title: $scope.Labels.Submitted, format: "{0:n0}" },
        { field: "Reduction", title: $scope.Labels.Reduction, format: "{0:n0}" },
        { field: "Spent", title: $scope.Labels.Spent, format: "{0:n0}" },
       { field: "Currency", title: $scope.Labels.Currency, template: '#if (Currency != -1) {# #:Currency# #} else {# USD #}#', },


     ];
     $scope.DashboardmatterGridOptions.autoBind = false;
  //   $scope.DashboardmatterGridOptions.groupable = false;


     

}]);
